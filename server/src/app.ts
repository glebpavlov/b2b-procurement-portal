import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import type { Express, NextFunction, Request, Response } from 'express';
import { createHealthRouter } from './routes/health.routes.js';
import { createInvoiceRouter } from './routes/invoice.routes.js';
import { createOrderRouter } from './routes/order.routes.js';
import { createCorsMiddleware } from './http/cors.middleware.js';
import { createErrorHandler, notFoundHandler } from './http/error-handler.js';
import type { OrderService } from './services/order.service.js';
import type { InvoiceService } from './services/invoice.service.js';

/**
 * EN: Dependencies required to build the Express application.
 * RU: Зависимости, необходимые для сборки Express-приложения.
 */
export interface AppOptions {
  /** EN: Order application service. / RU: Прикладной сервис заявки. */
  readonly orderService: OrderService;
  /** EN: Invoice streaming service. / RU: Сервис потоковой выдачи счёта. */
  readonly invoiceService: InvoiceService;
  /** EN: Optional built Angular directory served in production. / RU: Необязательная директория собранного Angular для production. */
  readonly clientDistDir?: string;
}

function mountClientSpa(app: Express, clientDistDir: string): void {
  const indexFile = join(clientDistDir, 'index.html');
  if (!existsSync(indexFile)) {
    return;
  }
  app.use(express.static(clientDistDir));
  app.use((request: Request, response: Response, next: NextFunction) => {
    // EN: Non-API GET requests fall back to index.html for client-side routing. | RU: GET-запросы не к API возвращают index.html для клиентской маршрутизации.
    if (request.method !== 'GET' || request.path.startsWith('/api')) {
      next();
      return;
    }
    response.sendFile(indexFile);
  });
}

/**
 * EN: Builds the Express app with API routes, optional SPA hosting and error handling.
 * RU: Собирает Express-приложение с API-маршрутами, опциональным SPA-хостингом и обработкой ошибок.
 */
export function createApp(options: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // EN: CORS is scoped to /api so static Angular assets stay same-origin only. | RU: CORS ограничен /api, чтобы статика Angular оставалась доступной только с того же источника.
  app.use('/api', createCorsMiddleware());
  app.use('/api/health', createHealthRouter());
  app.use('/api/order/invoice', createInvoiceRouter(options.invoiceService));
  app.use('/api/order', createOrderRouter(options.orderService));
  app.use('/api', notFoundHandler);

  if (options.clientDistDir !== undefined) {
    mountClientSpa(app, options.clientDistDir);
  }

  app.use(notFoundHandler);
  app.use(createErrorHandler());
  return app;
}
