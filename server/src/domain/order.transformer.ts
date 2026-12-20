import type {
  DemoScenarioId,
  OrderData,
  OrderItem,
  OrderMeta,
  OrderResponse,
  OrderSourceData,
  PaymentStatus,
  ProcessingStatus,
} from './order.types.js';
import { SCENARIO_DEFINITIONS } from './scenario.registry.js';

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
 * EN: Applies a demo scenario to the base order snapshot using pure transformations.
 * RU: Применяет демо-сценарий к базовому снимку заявки с помощью чистых преобразований.
 */
export function transformOrder(source: OrderSourceData, scenarioId: DemoScenarioId): OrderData {
  const definition = SCENARIO_DEFINITIONS[scenarioId];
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
 * EN: Builds computed UI metadata from a transformed order.
 * RU: Формирует вычисляемые метаданные для интерфейса из преобразованной заявки.
 */
export function buildOrderMeta(order: OrderData): OrderMeta {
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
 * EN: Builds the complete API response envelope for a scenario.
 * RU: Формирует полный конверт ответа API для сценария.
 */
export function buildOrderResponse(
  source: OrderSourceData,
  scenarioId: DemoScenarioId,
): OrderResponse {
  const order = transformOrder(source, scenarioId);
  return {
    scenario: scenarioId,
    order,
    meta: buildOrderMeta(order),
  };
}
