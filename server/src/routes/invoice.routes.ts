import { Router } from 'express';
import { pipeline } from 'node:stream/promises';
import type { InvoiceService } from '../services/invoice.service.js';

function isInlineRequested(value: unknown): boolean {
  return value === '1';
}

/**
 * EN: Creates the invoice router mounted at /api/order/invoice.
 * RU: Создаёт роутер счёта, монтируемый в /api/order/invoice.
 */
export function createInvoiceRouter(invoiceService: InvoiceService): Router {
  const router = Router();

  // EN: Streams the training PDF as an attachment, or inline with ?inline=1. | RU: Потоково отдаёт учебный PDF как вложение или inline при ?inline=1.
  router.get('/', async (request, response) => {
    const invoice = await invoiceService.openInvoice();
    const disposition = isInlineRequested(request.query['inline']) ? 'inline' : 'attachment';
    response.setHeader('Content-Type', 'application/pdf');
    response.setHeader('Content-Length', invoice.contentLength);
    response.setHeader('Content-Disposition', `${disposition}; filename="${invoice.filename}"`);
    response.setHeader('Cache-Control', 'no-store');
    // EN: pipeline propagates stream errors and closes the response safely. | RU: pipeline передаёт ошибки потока и безопасно закрывает ответ.
    await pipeline(invoice.stream, response);
  });

  return router;
}
