import type {
  DemoScenarioId,
  OrderData,
  OrderItem,
  OrderResponse,
} from '../app/core/models/order.models';

/**
 * EN: Ten source-like items matching the partial_matching demo scenario (9 matched, 1 pending).
 * RU: Десять исходных позиций сценария partial_matching (9 подобрано, 1 ожидает подбора).
 */
const BASE_ITEMS: readonly OrderItem[] = [
  {
    id: 1,
    clientName: 'Труба НПВХ для наружной канализации SN4 Ду110, 3 м',
    supplierName: 'Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм',
    supplierSku: 'DEMO-001',
    quantity: 8,
    unit: 'шт.',
    unitPriceKopecks: 203_800,
    lineTotalKopecks: 1_630_400,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 2,
    clientName: 'Труба НПВХ SN4 Ду110, 2 м',
    supplierName: 'Труба ПВХ для наружной канализации DN110 SN4, 2000 мм',
    supplierSku: 'DEMO-002',
    quantity: 32,
    unit: 'шт.',
    unitPriceKopecks: 90_500,
    lineTotalKopecks: 2_896_000,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 3,
    clientName: 'Отвод DN110 45°',
    supplierName: 'Отвод ПВХ для наружной канализации DN110, 45°',
    supplierSku: 'DEMO-003',
    quantity: 12,
    unit: 'шт.',
    unitPriceKopecks: 41_000,
    lineTotalKopecks: 492_000,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 4,
    clientName: 'Отвод DN110 87°',
    supplierName: 'Отвод ПВХ для наружной канализации DN110, 87°',
    supplierSku: 'DEMO-004',
    quantity: 10,
    unit: 'шт.',
    unitPriceKopecks: 45_500,
    lineTotalKopecks: 455_000,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 5,
    clientName: 'Тройник DN110 45°',
    supplierName: 'Тройник ПВХ для наружной канализации DN110, 45°',
    supplierSku: 'DEMO-005',
    quantity: 6,
    unit: 'шт.',
    unitPriceKopecks: 98_000,
    lineTotalKopecks: 588_000,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 6,
    clientName: 'Муфта DN110',
    supplierName: 'Муфта ПВХ соединительная для наружной канализации DN110',
    supplierSku: 'DEMO-006',
    quantity: 14,
    unit: 'шт.',
    unitPriceKopecks: 26_500,
    lineTotalKopecks: 371_000,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 7,
    clientName: 'Заглушка DN110',
    supplierName: 'Заглушка ПВХ для наружной канализации DN110',
    supplierSku: 'DEMO-007',
    quantity: 8,
    unit: 'шт.',
    unitPriceKopecks: 19_000,
    lineTotalKopecks: 152_000,
    shippingEta: '2-3 рабочих дня после оплаты',
    status: 'matched',
  },
  {
    id: 8,
    clientName: 'Труба DN160, 3 м',
    supplierName: 'Труба ПВХ для наружной канализации DN160 SN4, 3000 мм',
    supplierSku: 'DEMO-008',
    quantity: 10,
    unit: 'шт.',
    unitPriceKopecks: 487_000,
    lineTotalKopecks: 4_870_000,
    shippingEta: '5-7 рабочих дней после оплаты',
    status: 'matched',
  },
  {
    id: 9,
    clientName: 'Клапан обратный DN110',
    supplierName: 'Клапан обратный канализационный DN110',
    supplierSku: 'DEMO-009',
    quantity: 2,
    unit: 'шт.',
    unitPriceKopecks: 862_100,
    lineTotalKopecks: 1_724_200,
    shippingEta: '5-7 рабочих дней после оплаты',
    status: 'matched',
  },
  {
    id: 10,
    clientName: 'Тройник DN160/110 45°',
    supplierName: null,
    supplierSku: null,
    quantity: 4,
    unit: 'шт.',
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  },
];

const BASE_PAYER = {
  name: 'ООО Учебный покупатель',
  inn: '0000000000',
  kpp: '000000000',
  address: 'Учебный адрес, дом 0',
  email: 'buyer@example.com',
  isFictional: true,
  note: 'Вымышленные учебные реквизиты. Не для реальных платежей.',
};

const BASE_INVOICE = {
  number: 'DEMO-853933',
  filename: 'invoice-demo.pdf',
  url: '/materials/invoice-demo.pdf',
  isTraining: true,
  note: 'Учебный счёт. Не для реальных платежей.',
};

/**
 * EN: Default partial_matching response mirroring data/order.json totals (131 786,00 ₽).
 * RU: Ответ partial_matching по умолчанию, повторяющий итог data/order.json (131 786,00 ₽).
 */
export const MOCK_ORDER_RESPONSE: OrderResponse = {
  scenario: 'partial_matching',
  order: {
    number: '853933',
    processingStatus: 'matching',
    paymentStatus: 'unpaid',
    processedCount: 9,
    totalCount: 10,
    currency: 'RUB',
    totalKopecks: 13_178_600,
    payer: BASE_PAYER,
    invoice: BASE_INVOICE,
    items: BASE_ITEMS,
    processingNote: 'Девять позиций подобраны, одна ожидает подбора.',
  },
  meta: {
    matchedCount: 9,
    pendingCount: 1,
    isTotalFinal: false,
    requiresCustomerAction: false,
  },
};

function buildMatchedItems(): OrderItem[] {
  return BASE_ITEMS.map((item) => {
    if (item.id !== 10) {
      return item;
    }
    return {
      ...item,
      supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
      supplierSku: 'DEMO-010',
      unitPriceKopecks: 145_000,
      lineTotalKopecks: 580_000,
      shippingEta: '2-3 рабочих дня после оплаты',
      status: 'matched',
    };
  });
}

function buildPendingItems(): OrderItem[] {
  return BASE_ITEMS.map((item) => ({
    ...item,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }));
}

function buildAllMatchedResponse(): OrderResponse {
  return {
    scenario: 'all_matched',
    order: {
      ...MOCK_ORDER_RESPONSE.order,
      processingStatus: 'ready_for_approval',
      paymentStatus: 'invoice_issued',
      processedCount: 10,
      totalKopecks: 13_758_600,
      items: buildMatchedItems(),
    },
    meta: {
      matchedCount: 10,
      pendingCount: 0,
      isTotalFinal: true,
      requiresCustomerAction: true,
    },
  };
}

function buildJustReceivedResponse(): OrderResponse {
  return {
    scenario: 'just_received',
    order: {
      ...MOCK_ORDER_RESPONSE.order,
      processingStatus: 'received',
      paymentStatus: 'unpaid',
      processedCount: 0,
      totalKopecks: 0,
      items: buildPendingItems(),
    },
    meta: {
      matchedCount: 0,
      pendingCount: 10,
      isTotalFinal: false,
      requiresCustomerAction: false,
    },
  };
}

function buildConfirmedPaidResponse(): OrderResponse {
  return {
    scenario: 'confirmed_and_paid',
    order: {
      ...MOCK_ORDER_RESPONSE.order,
      processingStatus: 'confirmed',
      paymentStatus: 'paid',
      processedCount: 10,
      totalKopecks: 13_758_600,
      items: buildMatchedItems(),
    },
    meta: {
      matchedCount: 10,
      pendingCount: 0,
      isTotalFinal: true,
      requiresCustomerAction: false,
    },
  };
}

/**
 * EN: Typed mock responses for every demo scenario keyed by scenario id.
 * RU: Типизированные мок-ответы для каждого демо-сценария по идентификатору.
 */
export const MOCK_SCENARIO_RESPONSES: Record<DemoScenarioId, OrderResponse> = {
  partial_matching: MOCK_ORDER_RESPONSE,
  just_received: buildJustReceivedResponse(),
  all_matched: buildAllMatchedResponse(),
  confirmed_and_paid: buildConfirmedPaidResponse(),
};

/**
 * EN: Returns a deep-enough copy of a scenario order with optional overrides.
 * RU: Возвращает копию заявки сценария с необязательными переопределениями.
 */
export function buildOrderResponse(
  scenario: DemoScenarioId,
  orderOverrides: Partial<OrderData> = {},
): OrderResponse {
  const base = MOCK_SCENARIO_RESPONSES[scenario];
  return {
    ...base,
    order: { ...base.order, ...orderOverrides },
  };
}
