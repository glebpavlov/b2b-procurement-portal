import type {
  DemoScenarioId,
  OrderItem,
  PaymentStatus,
  ProcessingStatus,
} from './order.types.js';
import { DEMO_SCENARIO_IDS } from './order.types.js';

/**
 * EN: Default scenario returned when no scenario query parameter is provided.
 * RU: Сценарий по умолчанию, возвращаемый без параметра scenario.
 */
export const DEFAULT_SCENARIO: DemoScenarioId = 'partial_matching';

const UNMATCHED_DEMO_ITEM_ID = 10;
const DEMO_UNMATCHED_UNIT_PRICE_KOPECKS = 145_000;

const DEMO_UNMATCHED_SUPPLIER_MATCH = {
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  shippingEta: '2-3 рабочих дня после оплаты',
} as const;

/**
 * EN: Pure rule set describing how one demo scenario transforms order items and statuses.
 * RU: Набор чистых правил, описывающих преобразование позиций и статусов для одного демо-сценария.
 */
export interface ScenarioDefinition {
  /** EN: Scenario identifier. / RU: Идентификатор сценария. */
  readonly id: DemoScenarioId;
  /** EN: Processing status produced by the scenario. / RU: Статус обработки, задаваемый сценарием. */
  readonly processingStatus: ProcessingStatus;
  /** EN: Payment status produced by the scenario. / RU: Статус оплаты, задаваемый сценарием. */
  readonly paymentStatus: PaymentStatus;
  /** EN: Optional note override; null keeps the source order note. / RU: Переопределение примечания; null сохраняет исходное примечание заявки. */
  readonly noteOverride: string | null;
  /** EN: Pure item list transformer. / RU: Чистое преобразование списка позиций. */
  readonly transformItems: (items: readonly OrderItem[]) => OrderItem[];
}

function cloneItem(item: OrderItem): OrderItem {
  return { ...item };
}

function toPendingItem(item: OrderItem): OrderItem {
  // EN: Pending items keep no price fields so they are never rendered as free goods. | RU: Ожидающие позиции не имеют ценовых полей, чтобы не отображаться как бесплатные товары.
  return {
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  };
}

function toMatchedItem(item: OrderItem): OrderItem {
  if (item.id !== UNMATCHED_DEMO_ITEM_ID) {
    return cloneItem(item);
  }
  // EN: Item #10 receives a deterministic demo supplier offer; line total is unit price * quantity in kopecks. | RU: Позиция №10 получает детерминированное демо-предложение; сумма строки — цена * количество в копейках.
  return {
    ...item,
    supplierName: DEMO_UNMATCHED_SUPPLIER_MATCH.supplierName,
    supplierSku: DEMO_UNMATCHED_SUPPLIER_MATCH.supplierSku,
    unitPriceKopecks: DEMO_UNMATCHED_UNIT_PRICE_KOPECKS,
    lineTotalKopecks: DEMO_UNMATCHED_UNIT_PRICE_KOPECKS * item.quantity,
    shippingEta: DEMO_UNMATCHED_SUPPLIER_MATCH.shippingEta,
    status: 'matched',
  };
}

function keepItems(items: readonly OrderItem[]): OrderItem[] {
  return items.map(cloneItem);
}

function resetItemsToPending(items: readonly OrderItem[]): OrderItem[] {
  return items.map(toPendingItem);
}

function matchAllItems(items: readonly OrderItem[]): OrderItem[] {
  return items.map(toMatchedItem);
}

/**
 * EN: Lookup table of all demo scenarios keyed by scenario identifier.
 * RU: Таблица всех демо-сценариев с ключом по идентификатору сценария.
 */
export const SCENARIO_DEFINITIONS: Record<DemoScenarioId, ScenarioDefinition> = {
  partial_matching: {
    id: 'partial_matching',
    processingStatus: 'matching',
    paymentStatus: 'unpaid',
    noteOverride: null,
    transformItems: keepItems,
  },
  just_received: {
    id: 'just_received',
    processingStatus: 'received',
    paymentStatus: 'unpaid',
    noteOverride: 'Заявка получена. Позиции ожидают подбора поставщиком.',
    transformItems: resetItemsToPending,
  },
  all_matched: {
    id: 'all_matched',
    processingStatus: 'ready_for_approval',
    paymentStatus: 'invoice_issued',
    noteOverride: 'Все позиции подобраны. Проверьте предложение и оплатите счёт.',
    transformItems: matchAllItems,
  },
  confirmed_and_paid: {
    id: 'confirmed_and_paid',
    processingStatus: 'confirmed',
    paymentStatus: 'paid',
    noteOverride: 'Заявка подтверждена, счёт оплачен. Заказ передан в работу.',
    transformItems: matchAllItems,
  },
};

/**
 * EN: Runtime type guard for supported demo scenario identifiers.
 * RU: Runtime-проверка типа для поддерживаемых идентификаторов демо-сценариев.
 */
export function isDemoScenarioId(value: string): value is DemoScenarioId {
  return DEMO_SCENARIO_IDS.some((scenarioId) => scenarioId === value);
}
