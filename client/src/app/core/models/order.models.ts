/**
 * EN: Ordered list of demo scenarios supported by the API.
 * RU: Упорядоченный список демо-сценариев, поддерживаемых API.
 */
export const DEMO_SCENARIO_IDS = [
  'partial_matching',
  'just_received',
  'all_matched',
  'confirmed_and_paid',
] as const;

/**
 * EN: Identifier of a demo scenario.
 * RU: Идентификатор демо-сценария.
 */
export type DemoScenarioId = (typeof DEMO_SCENARIO_IDS)[number];

/**
 * EN: Default scenario used on first load.
 * RU: Сценарий по умолчанию при первой загрузке.
 */
export const DEFAULT_SCENARIO: DemoScenarioId = 'partial_matching';

/**
 * EN: Supplier matching state of a single order item.
 * RU: Состояние подбора поставщика для отдельной позиции заявки.
 */
export type ItemStatus = 'matched' | 'pending';

/**
 * EN: Payment state independent from processing state.
 * RU: Состояние оплаты, независимое от состояния обработки.
 */
export type PaymentStatus = 'unpaid' | 'invoice_issued' | 'paid';

/**
 * EN: Customer-facing order processing state.
 * RU: Состояние обработки заявки, отображаемое покупателю.
 */
export type ProcessingStatus =
  | 'received'
  | 'matching'
  | 'ready_for_approval'
  | 'confirmed';

/**
 * EN: Currency code supported by the API.
 * RU: Код валюты, поддерживаемый API.
 */
export type CurrencyCode = 'RUB';

/**
 * EN: Payer details.
 * RU: Реквизиты плательщика.
 */
export interface PayerInfo {
  readonly name: string;
  readonly inn: string;
  readonly kpp: string;
  readonly address: string;
  readonly email: string;
  readonly isFictional: boolean;
  readonly note: string;
}

/**
 * EN: Invoice metadata.
 * RU: Метаданные счёта.
 */
export interface InvoiceInfo {
  readonly number: string;
  readonly filename: string;
  readonly url: string;
  readonly isTraining: boolean;
  readonly note: string;
}

/**
 * EN: Order line item with supplier matching result.
 * RU: Позиция заявки с результатом подбора поставщика.
 */
export interface OrderItem {
  readonly id: number;
  readonly clientName: string;
  readonly supplierName: string | null;
  readonly supplierSku: string | null;
  readonly quantity: number;
  readonly unit: string;
  readonly unitPriceKopecks: number | null;
  readonly lineTotalKopecks: number | null;
  readonly shippingEta: string | null;
  readonly status: ItemStatus;
}

/**
 * EN: Order data returned by the API.
 * RU: Данные заявки, возвращаемые API.
 */
export interface OrderData {
  readonly number: string;
  readonly processingStatus: ProcessingStatus;
  readonly paymentStatus: PaymentStatus;
  readonly processedCount: number;
  readonly totalCount: number;
  readonly currency: CurrencyCode;
  readonly totalKopecks: number;
  readonly payer: PayerInfo;
  readonly invoice: InvoiceInfo;
  readonly items: readonly OrderItem[];
  readonly processingNote: string;
}

/**
 * EN: Base order snapshot loaded from the local training JSON before scenario transformation.
 * RU: Базовый снимок заявки из локального учебного JSON до применения демо-сценария.
 */
export type OrderSourceData = Omit<OrderData, 'processingStatus'>;

/**
 * EN: Computed metadata for UI rendering.
 * RU: Вычисляемые метаданные для отображения в интерфейсе.
 */
export interface OrderMeta {
  readonly matchedCount: number;
  readonly pendingCount: number;
  readonly isTotalFinal: boolean;
  readonly requiresCustomerAction: boolean;
}

/**
 * EN: Response envelope of GET /api/order.
 * RU: Конверт ответа GET /api/order.
 */
export interface OrderResponse {
  readonly scenario: DemoScenarioId;
  readonly order: OrderData;
  readonly meta: OrderMeta;
}
