import type {
  CurrencyCode,
  InvoiceInfo,
  ItemStatus,
  OrderItem,
  OrderSourceData,
  PayerInfo,
  PaymentStatus,
} from '../models/order.models';

/**
 * EN: Raised when bundled order JSON violates the expected client-side schema.
 * RU: Возникает, когда встроенный JSON заявки не соответствует ожидаемой клиентской схеме.
 */
export class InvalidLocalOrderDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidLocalOrderDataError';
  }
}

const PAYMENT_STATUSES: readonly PaymentStatus[] = ['unpaid', 'invoice_issued', 'paid'];
const ITEM_STATUSES: readonly ItemStatus[] = ['matched', 'pending'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new InvalidLocalOrderDataError(`${path} must be an object`);
  }
  return value;
}

function readString(record: Record<string, unknown>, key: string, path: string): string {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new InvalidLocalOrderDataError(`${path}.${key} must be a string`);
  }
  return value;
}

function readNullableString(
  record: Record<string, unknown>,
  key: string,
  path: string,
): string | null {
  const value = record[key];
  if (value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new InvalidLocalOrderDataError(`${path}.${key} must be a string or null`);
  }
  return value;
}

function readBoolean(record: Record<string, unknown>, key: string, path: string): boolean {
  const value = record[key];
  if (typeof value !== 'boolean') {
    throw new InvalidLocalOrderDataError(`${path}.${key} must be a boolean`);
  }
  return value;
}

function readInteger(
  record: Record<string, unknown>,
  key: string,
  path: string,
  minimum: number,
): number {
  const value = record[key];
  if (typeof value !== 'number' || !Number.isInteger(value) || value < minimum) {
    throw new InvalidLocalOrderDataError(`${path}.${key} must be an integer >= ${minimum}`);
  }
  return value;
}

function readNullableInteger(
  record: Record<string, unknown>,
  key: string,
  path: string,
): number | null {
  if (record[key] === null) {
    return null;
  }
  return readInteger(record, key, path, 0);
}

function readEnum<T extends string>(
  record: Record<string, unknown>,
  key: string,
  path: string,
  allowed: readonly T[],
): T {
  const value = record[key];
  if (typeof value !== 'string') {
    throw new InvalidLocalOrderDataError(`${path}.${key} must be a string`);
  }
  for (const allowedValue of allowed) {
    if (value === allowedValue) {
      return allowedValue;
    }
  }
  throw new InvalidLocalOrderDataError(`${path}.${key} has unsupported value "${value}"`);
}

function parsePayer(value: unknown): PayerInfo {
  const record = asRecord(value, 'payer');
  return {
    name: readString(record, 'name', 'payer'),
    inn: readString(record, 'inn', 'payer'),
    kpp: readString(record, 'kpp', 'payer'),
    address: readString(record, 'address', 'payer'),
    email: readString(record, 'email', 'payer'),
    isFictional: readBoolean(record, 'isFictional', 'payer'),
    note: readString(record, 'note', 'payer'),
  };
}

function parseInvoice(value: unknown): InvoiceInfo {
  const record = asRecord(value, 'invoice');
  return {
    number: readString(record, 'number', 'invoice'),
    filename: readString(record, 'filename', 'invoice'),
    url: readString(record, 'url', 'invoice'),
    isTraining: readBoolean(record, 'isTraining', 'invoice'),
    note: readString(record, 'note', 'invoice'),
  };
}

function parseItem(value: unknown, index: number): OrderItem {
  const path = `items[${index}]`;
  const record = asRecord(value, path);
  return {
    id: readInteger(record, 'id', path, 1),
    clientName: readString(record, 'clientName', path),
    supplierName: readNullableString(record, 'supplierName', path),
    supplierSku: readNullableString(record, 'supplierSku', path),
    quantity: readInteger(record, 'quantity', path, 1),
    unit: readString(record, 'unit', path),
    unitPriceKopecks: readNullableInteger(record, 'unitPriceKopecks', path),
    lineTotalKopecks: readNullableInteger(record, 'lineTotalKopecks', path),
    shippingEta: readNullableString(record, 'shippingEta', path),
    status: readEnum(record, 'status', path, ITEM_STATUSES),
  };
}

function parseCurrency(record: Record<string, unknown>): CurrencyCode {
  const value = readString(record, 'currency', 'order');
  if (value !== 'RUB') {
    throw new InvalidLocalOrderDataError(`order.currency has unsupported value "${value}"`);
  }
  return value;
}

/**
 * EN: Validates the bundled JSON and converts it into a typed base order snapshot.
 * RU: Проверяет встроенный JSON и преобразует его в типизированный базовый снимок заявки.
 */
export function parseOrderSourceData(input: unknown): OrderSourceData {
  const record = asRecord(input, 'order');
  const rawItems = record['items'];
  if (!Array.isArray(rawItems)) {
    throw new InvalidLocalOrderDataError('order.items must be an array');
  }
  return {
    number: readString(record, 'number', 'order'),
    paymentStatus: readEnum(record, 'paymentStatus', 'order', PAYMENT_STATUSES),
    processedCount: readInteger(record, 'processedCount', 'order', 0),
    totalCount: readInteger(record, 'totalCount', 'order', 0),
    currency: parseCurrency(record),
    totalKopecks: readInteger(record, 'totalKopecks', 'order', 0),
    payer: parsePayer(record['payer']),
    invoice: parseInvoice(record['invoice']),
    items: rawItems.map((item, index) => parseItem(item, index)),
    processingNote: readString(record, 'processingNote', 'order'),
  };
}
