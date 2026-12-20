import { fileURLToPath } from 'node:url';
import type { Express } from 'express';
import { createApp } from '../src/app.js';
import { FileOrderRepository } from '../src/data/order.repository.js';
import type { OrderData, OrderItem, OrderSourceData } from '../src/domain/order.types.js';
import { InvoiceService } from '../src/services/invoice.service.js';
import { OrderService } from '../src/services/order.service.js';

export const ORDER_FILE = fileURLToPath(new URL('../../data/order.json', import.meta.url));
export const INVOICE_FILE = fileURLToPath(new URL('../../data/invoice-demo.pdf', import.meta.url));

/**
 * EN: Builds the Express app wired to real data files for API tests.
 * RU: Собирает Express-приложение с реальными файлами данных для API-тестов.
 */
export function createTestApp(clientDistDir?: string): Express {
  const orderService = new OrderService(new FileOrderRepository(ORDER_FILE));
  const invoiceService = new InvoiceService(INVOICE_FILE, 'invoice-demo.pdf');
  if (clientDistDir === undefined) {
    return createApp({ orderService, invoiceService });
  }
  return createApp({ orderService, invoiceService, clientDistDir });
}

/**
 * EN: Loads the base order snapshot from the real training data file.
 * RU: Загружает базовый снимок заявки из реального файла учебных данных.
 */
export async function loadBaseOrder(): Promise<OrderSourceData> {
  return new FileOrderRepository(ORDER_FILE).loadBaseOrder();
}

/**
 * EN: Finds an order item by id or throws, preserving strict typing in tests.
 * RU: Находит позицию заявки по id или выбрасывает ошибку, сохраняя строгую типизацию в тестах.
 */
export function getItemById(order: OrderData, id: number): OrderItem {
  const item = order.items.find((candidate) => candidate.id === id);
  if (item === undefined) {
    throw new Error(`Expected order item #${id} to exist`);
  }
  return item;
}
