import { beforeAll, describe, expect, it } from 'vitest';
import { buildOrderMeta, buildOrderResponse, transformOrder } from '../src/domain/order.transformer.js';
import type {
  DemoScenarioId,
  OrderItem,
  OrderSourceData,
  PaymentStatus,
  ProcessingStatus,
} from '../src/domain/order.types.js';
import { getItemById, loadBaseOrder } from './test-context.js';

interface ScenarioExpectation {
  readonly scenarioId: DemoScenarioId;
  readonly processingStatus: ProcessingStatus;
  readonly paymentStatus: PaymentStatus;
  readonly processedCount: number;
  readonly totalKopecks: number;
  readonly matchedCount: number;
  readonly pendingCount: number;
  readonly isTotalFinal: boolean;
  readonly requiresCustomerAction: boolean;
}

const SCENARIO_EXPECTATIONS: readonly ScenarioExpectation[] = [
  {
    scenarioId: 'partial_matching',
    processingStatus: 'matching',
    paymentStatus: 'unpaid',
    processedCount: 9,
    totalKopecks: 13_178_600,
    matchedCount: 9,
    pendingCount: 1,
    isTotalFinal: false,
    requiresCustomerAction: false,
  },
  {
    scenarioId: 'just_received',
    processingStatus: 'received',
    paymentStatus: 'unpaid',
    processedCount: 0,
    totalKopecks: 0,
    matchedCount: 0,
    pendingCount: 10,
    isTotalFinal: false,
    requiresCustomerAction: false,
  },
  {
    scenarioId: 'all_matched',
    processingStatus: 'ready_for_approval',
    paymentStatus: 'invoice_issued',
    processedCount: 10,
    totalKopecks: 13_758_600,
    matchedCount: 10,
    pendingCount: 0,
    isTotalFinal: true,
    requiresCustomerAction: true,
  },
  {
    scenarioId: 'confirmed_and_paid',
    processingStatus: 'confirmed',
    paymentStatus: 'paid',
    processedCount: 10,
    totalKopecks: 13_758_600,
    matchedCount: 10,
    pendingCount: 0,
    isTotalFinal: true,
    requiresCustomerAction: false,
  },
];

function assertMatchedItemMath(items: readonly OrderItem[]): void {
  for (const item of items) {
    if (item.status !== 'matched') {
      expect(item.unitPriceKopecks).toBeNull();
      expect(item.lineTotalKopecks).toBeNull();
      continue;
    }
    expect(item.unitPriceKopecks).not.toBeNull();
    expect(item.lineTotalKopecks).toBe((item.unitPriceKopecks ?? 0) * item.quantity);
  }
}

function sumLineTotals(items: readonly OrderItem[]): number {
  return items.reduce((total, item) => total + (item.lineTotalKopecks ?? 0), 0);
}

describe('scenario transformer', () => {
  let base: OrderSourceData;

  beforeAll(async () => {
    base = await loadBaseOrder();
  });

  for (const expected of SCENARIO_EXPECTATIONS) {
    it(`produces exact totals, counts and statuses for ${expected.scenarioId}`, () => {
      const response = buildOrderResponse(base, expected.scenarioId);
      const { order, meta } = response;

      expect(response.scenario).toBe(expected.scenarioId);
      expect(order.processingStatus).toBe(expected.processingStatus);
      expect(order.paymentStatus).toBe(expected.paymentStatus);
      expect(order.processedCount).toBe(expected.processedCount);
      expect(order.totalCount).toBe(10);
      expect(order.totalKopecks).toBe(expected.totalKopecks);
      expect(order.items).toHaveLength(10);
      expect(meta).toEqual({
        matchedCount: expected.matchedCount,
        pendingCount: expected.pendingCount,
        isTotalFinal: expected.isTotalFinal,
        requiresCustomerAction: expected.requiresCustomerAction,
      });

      assertMatchedItemMath(order.items);
      expect(sumLineTotals(order.items)).toBe(order.totalKopecks);
    });
  }

  it('keeps partial_matching aligned with the source order.json', () => {
    const order = transformOrder(base, 'partial_matching');

    expect(order.number).toBe('853933');
    expect(order.paymentStatus).toBe('unpaid');
    expect(order.processingStatus).toBe('matching');
    expect(order.processedCount).toBe(9);
    expect(order.totalKopecks).toBe(13_178_600);
    expect(order.items).toEqual(base.items);
    expect(order.payer).toEqual(base.payer);
    expect(order.invoice).toEqual(base.invoice);
    expect(order.processingNote).toBe(base.processingNote);
  });

  it('turns every item into pending with null offer fields for just_received', () => {
    const order = transformOrder(base, 'just_received');

    expect(order.items).toHaveLength(10);
    expect(order.items.every((item) => item.status === 'pending')).toBe(true);
    for (const item of order.items) {
      expect(item.supplierName).toBeNull();
      expect(item.supplierSku).toBeNull();
      expect(item.unitPriceKopecks).toBeNull();
      expect(item.lineTotalKopecks).toBeNull();
      expect(item.shippingEta).toBeNull();
      expect(item.clientName).toBeTruthy();
    }
    expect(order.totalKopecks).toBe(0);
    expect(order.processedCount).toBe(0);
  });

  it('matches item #10 with the demo supplier offer for all_matched', () => {
    const order = transformOrder(base, 'all_matched');
    const item = getItemById(order, 10);

    expect(item.clientName).toBe('Тройник DN160/110 45°');
    expect(item.quantity).toBe(4);
    expect(item.unit).toBe('шт.');
    expect(item.supplierName).toBeTruthy();
    expect(item.supplierSku).toBe('DEMO-010');
    expect(item.unitPriceKopecks).toBe(145_000);
    expect(item.lineTotalKopecks).toBe(580_000);
    expect(item.shippingEta).toBe('2-3 рабочих дня после оплаты');
    expect(item.status).toBe('matched');
    expect(order.processedCount).toBe(10);
    expect(order.totalKopecks).toBe(13_758_600);
    expect(order.processingStatus).toBe('ready_for_approval');
    expect(order.paymentStatus).toBe('invoice_issued');
    expect(order.items.every((candidate) => candidate.status === 'matched')).toBe(true);
  });

  it('keeps all items matched for confirmed_and_paid with paid status', () => {
    const order = transformOrder(base, 'confirmed_and_paid');
    const item = getItemById(order, 10);

    expect(item.status).toBe('matched');
    expect(item.lineTotalKopecks).toBe(580_000);
    expect(order.processedCount).toBe(10);
    expect(order.totalKopecks).toBe(13_758_600);
    expect(order.processingStatus).toBe('confirmed');
    expect(order.paymentStatus).toBe('paid');
  });

  it('separates processing status from payment status', () => {
    const partial = transformOrder(base, 'partial_matching');
    const allMatched = transformOrder(base, 'all_matched');
    const paid = transformOrder(base, 'confirmed_and_paid');

    // EN: The invoice can be issued while processing is still awaiting customer approval. | RU: Счёт может быть выставлен, пока обработка ещё ожидает согласования покупателем.
    expect(allMatched.processingStatus).toBe('ready_for_approval');
    expect(allMatched.paymentStatus).toBe('invoice_issued');
    expect(partial.processingStatus).toBe('matching');
    expect(partial.paymentStatus).toBe('unpaid');
    expect(paid.processingStatus).toBe('confirmed');
    expect(paid.paymentStatus).toBe('paid');
  });

  it('does not mutate the source order snapshot', () => {
    const snapshot = structuredClone(base);
    transformOrder(base, 'just_received');
    transformOrder(base, 'all_matched');
    transformOrder(base, 'confirmed_and_paid');
    expect(base).toEqual(snapshot);
  });

  it('computes customer action flags from statuses', () => {
    const allMatched = transformOrder(base, 'all_matched');
    expect(buildOrderMeta(allMatched).requiresCustomerAction).toBe(true);

    const paid = transformOrder(base, 'confirmed_and_paid');
    expect(buildOrderMeta(paid).requiresCustomerAction).toBe(false);
  });
});
