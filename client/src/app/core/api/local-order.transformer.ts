import type {
  DemoScenarioId,
  OrderData,
  OrderItem,
  OrderMeta,
  OrderResponse,
  OrderSourceData,
  PaymentStatus,
  ProcessingStatus,
} from '../models/order.models';
import { LOCAL_SCENARIO_DEFINITIONS } from './local-scenario.registry';

function countMatchedItems(items: readonly OrderItem[]): number {
  return items.filter((item) => item.status === 'matched').length;
}

function sumMatchedTotalKopecks(items: readonly OrderItem[]): number {
  // EN: Only matched items contribute to the total; pending items have no price and never count as zero-cost goods. | RU: В итог входят только подобранные позиции; ожидающие позиции без цены не считаются бесплатными.
  return items.reduce((total, item) => {
    if (item.status !== 'matched' || item.lineTotalKopecks === null) {
      return total;
    }
    return total + item.lineTotalKopecks;
  }, 0);
}

function requiresCustomerAction(
  processingStatus: ProcessingStatus,
  paymentStatus: PaymentStatus,
): boolean {
  if (processingStatus === 'ready_for_approval') {
    return true;
  }
  return processingStatus === 'confirmed' && paymentStatus !== 'paid';
}

/**
 * EN: Applies a demo scenario to the bundled order snapshot using the same pure rules as the server.
 * RU: Применяет демо-сценарий к встроенному снимку заявки по тем же чистым правилам, что и сервер.
 */
export function transformLocalOrder(
  source: OrderSourceData,
  scenarioId: DemoScenarioId,
): OrderData {
  const definition = LOCAL_SCENARIO_DEFINITIONS[scenarioId];
  const items = definition.transformItems(source.items);
  const processedCount = countMatchedItems(items);
  return {
    number: source.number,
    processingStatus: definition.processingStatus,
    paymentStatus: definition.paymentStatus,
    processedCount,
    totalCount: items.length,
    currency: source.currency,
    totalKopecks: sumMatchedTotalKopecks(items),
    payer: { ...source.payer },
    invoice: { ...source.invoice },
    items,
    processingNote: definition.noteOverride ?? source.processingNote,
  };
}

/**
 * EN: Builds computed UI metadata from a transformed local order.
 * RU: Формирует вычисляемые метаданные интерфейса из преобразованной локальной заявки.
 */
export function buildLocalOrderMeta(order: OrderData): OrderMeta {
  const matchedCount = order.items.filter((item) => item.status === 'matched').length;
  const pendingCount = order.totalCount - matchedCount;
  return {
    matchedCount,
    pendingCount,
    isTotalFinal: pendingCount === 0,
    requiresCustomerAction: requiresCustomerAction(order.processingStatus, order.paymentStatus),
  };
}

/**
 * EN: Builds the complete response envelope for a client-side fallback scenario.
 * RU: Формирует полный конверт ответа для клиентского fallback-сценария.
 */
export function buildLocalOrderResponse(
  source: OrderSourceData,
  scenarioId: DemoScenarioId,
): OrderResponse {
  const order = transformLocalOrder(source, scenarioId);
  return {
    scenario: scenarioId,
    order,
    meta: buildLocalOrderMeta(order),
  };
}
