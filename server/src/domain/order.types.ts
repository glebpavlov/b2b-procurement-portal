/**
 * EN: Ordered list of all supported demo scenarios.
 * RU: Упорядоченный список всех поддерживаемых демо-сценариев.
 */
export const DEMO_SCENARIO_IDS = [
  'partial_matching',
  'just_received',
  'all_matched',
  'confirmed_and_paid',
] as const;

/**
 * EN: Identifier of a demo scenario that changes the order state.
 * RU: Идентификатор демо-сценария, изменяющего состояние заявки.
 */
export type DemoScenarioId = (typeof DEMO_SCENARIO_IDS)[number];

/**
 * EN: Supplier matching state of a single order item.
 * RU: Состояние подбора поставщика для отдельной позиции заявки.
 */
export type ItemStatus = 'matched' | 'pending';

/**
 * EN: Payment state, independent from the order processing state.
 * RU: Состояние оплаты, не зависящее от состояния обработки заявки.
 */
export type PaymentStatus = 'unpaid' | 'invoice_issued' | 'paid';

/**
 * EN: Order processing state shown to the customer.
 * RU: Состояние обработки заявки, отображаемое покупателю.
 */
export type ProcessingStatus =
  | 'received'
  | 'matching'
  | 'ready_for_approval'
  | 'confirmed';

/**
 * EN: Currency code supported by the order domain.
 * RU: Код валюты, поддерживаемый доменом заявки.
 */
export type CurrencyCode = 'RUB';

/**
 * EN: Payer (customer) details from the training order data.
 * RU: Реквизиты плательщика (покупателя) из учебных данных заявки.
 */
export interface PayerInfo {
  /** EN: Legal entity name. / RU: Наименование юридического лица. */
  name: string;
  /** EN: Tax identification number. / RU: ИНН. */
  inn: string;
  /** EN: Tax registration reason code. / RU: КПП. */
  kpp: string;
  /** EN: Legal address. / RU: Юридический адрес. */
  address: string;
  /** EN: Contact email. / RU: Контактный email. */
  email: string;
  /** EN: Marks training fictional details. / RU: Признак вымышленных учебных реквизитов. */
  isFictional: boolean;
  /** EN: Explanatory note for the payer. / RU: Пояснение к реквизитам плательщика. */
  note: string;
}

/**
 * EN: Metadata of the invoice attached to the order.
 * RU: Метаданные счёта, прикреплённого к заявке.
 */
export interface InvoiceInfo {
  /** EN: Invoice number. / RU: Номер счёта. */
  number: string;
  /** EN: Downloadable PDF file name. / RU: Имя PDF-файла для скачивания. */
  filename: string;
  /** EN: Source path/URL of the invoice. / RU: Исходный путь/URL счёта. */
  url: string;
  /** EN: Marks training invoice. / RU: Признак учебного счёта. */
  isTraining: boolean;
  /** EN: Explanatory note for the invoice. / RU: Пояснение к счёту. */
  note: string;
}

/**
 * EN: Single line of the customer order with supplier matching result.
 * RU: Отдельная строка заявки покупателя с результатом подбора поставщика.
 */
export interface OrderItem {
  /** EN: Stable item identifier. / RU: Стабильный идентификатор позиции. */
  id: number;
  /** EN: Original customer item name. / RU: Исходное наименование позиции клиента. */
  clientName: string;
  /** EN: Matched supplier product name or null while pending. / RU: Наименование товара поставщика или null, пока позиция ожидает подбора. */
  supplierName: string | null;
  /** EN: Supplier SKU or null while pending. / RU: Артикул поставщика или null, пока позиция ожидает подбора. */
  supplierSku: string | null;
  /** EN: Requested quantity. / RU: Запрошенное количество. */
  quantity: number;
  /** EN: Unit of measure. / RU: Единица измерения. */
  unit: string;
  /** EN: Unit price in kopecks or null while pending. / RU: Цена за единицу в копейках или null, пока позиция ожидает подбора. */
  unitPriceKopecks: number | null;
  /** EN: Line total in kopecks or null while pending. / RU: Сумма по позиции в копейках или null, пока позиция ожидает подбора. */
  lineTotalKopecks: number | null;
  /** EN: Estimated shipping lead time or null when unknown. / RU: Ориентировочный срок отгрузки или null, если он неизвестен. */
  shippingEta: string | null;
  /** EN: Matching state of the item. / RU: Состояние подбора позиции. */
  status: ItemStatus;
}

/**
 * EN: Complete order state returned by the cabinet API.
 * RU: Полное состояние заявки, возвращаемое API кабинета.
 */
export interface OrderData {
  /** EN: Customer-facing order number. / RU: Номер заявки для покупателя. */
  number: string;
  /** EN: Current processing state. / RU: Текущее состояние обработки. */
  processingStatus: ProcessingStatus;
  /** EN: Current payment state. / RU: Текущее состояние оплаты. */
  paymentStatus: PaymentStatus;
  /** EN: Number of items with a supplier offer. / RU: Количество позиций с предложением поставщика. */
  processedCount: number;
  /** EN: Total number of requested items. / RU: Общее количество позиций в заявке. */
  totalCount: number;
  /** EN: Currency of all amounts. / RU: Валюта всех сумм. */
  currency: CurrencyCode;
  /** EN: Sum of matched line totals in kopecks. / RU: Сумма подобранных позиций в копейках. */
  totalKopecks: number;
  /** EN: Payer details. / RU: Реквизиты плательщика. */
  payer: PayerInfo;
  /** EN: Invoice metadata. / RU: Метаданные счёта. */
  invoice: InvoiceInfo;
  /** EN: Order items in display order. / RU: Позиции заявки в порядке отображения. */
  items: OrderItem[];
  /** EN: Training note about processing progress. / RU: Учебное примечание о ходе обработки. */
  processingNote: string;
}

/**
 * EN: Base order snapshot loaded from data/order.json before scenario transformation.
 * RU: Базовый снимок заявки из data/order.json до применения демо-сценария.
 */
export type OrderSourceData = Omit<OrderData, 'processingStatus'>;

/**
 * EN: Computed metadata derived from a concrete order scenario.
 * RU: Вычисляемые метаданные, производные от конкретного сценария заявки.
 */
export interface OrderMeta {
  /** EN: Number of matched items. / RU: Количество подобранных позиций. */
  matchedCount: number;
  /** EN: Number of items still awaiting matching. / RU: Количество позиций, ожидающих подбора. */
  pendingCount: number;
  /** EN: True when all items are matched and the total will not change. / RU: Истина, когда все позиции подобраны и итог не изменится. */
  isTotalFinal: boolean;
  /** EN: True when the customer must approve the offer or pay the invoice. / RU: Истина, когда покупателю нужно согласовать предложение или оплатить счёт. */
  requiresCustomerAction: boolean;
}

/**
 * EN: API response envelope for GET /api/order.
 * RU: Конверт ответа API для GET /api/order.
 */
export interface OrderResponse {
  /** EN: Applied demo scenario identifier. / RU: Идентификатор применённого демо-сценария. */
  scenario: DemoScenarioId;
  /** EN: Order data with scenario transformation applied. / RU: Данные заявки после применения сценария. */
  order: OrderData;
  /** EN: Computed metadata for UI rendering. / RU: Вычисляемые метаданные для отображения в интерфейсе. */
  meta: OrderMeta;
}
