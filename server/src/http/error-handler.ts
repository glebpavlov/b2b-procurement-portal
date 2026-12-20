import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import { OrderRepositoryError } from '../data/order.repository.js';
import { InvoiceFileNotFoundError } from '../services/invoice.service.js';
import type { ApiErrorResponse } from './api-error.js';

function sendError(response: Response, status: number, body: ApiErrorResponse): void {
  response.status(status).json(body);
}

function buildError(code: string, message: string): ApiErrorResponse {
  return { error: { code, message } };
}

/**
 * EN: Express middleware returning a JSON 404 envelope for unmatched routes.
 * RU: Express-middleware, возвращающее JSON-конверт 404 для необработанных маршрутов.
 */
export function notFoundHandler(request: Request, response: Response): void {
  sendError(
    response,
    404,
    buildError('NOT_FOUND', `Route not found: ${request.method} ${request.path}`),
  );
}

/**
 * EN: Creates the terminal Express error handler translating domain errors into JSON responses.
 * RU: Создаёт финальный обработчик ошибок Express, преобразующий доменные ошибки в JSON-ответы.
 */
export function createErrorHandler(): ErrorRequestHandler {
  return (
    error: unknown,
    _request: Request,
    response: Response,
    next: NextFunction,
  ): void => {
    if (response.headersSent) {
      next(error);
      return;
    }
    if (error instanceof InvoiceFileNotFoundError) {
      sendError(response, 404, buildError('INVOICE_NOT_FOUND', error.message));
      return;
    }
    if (error instanceof OrderRepositoryError) {
      sendError(response, 500, buildError('ORDER_DATA_UNAVAILABLE', error.message));
      return;
    }
    sendError(response, 500, buildError('INTERNAL_ERROR', 'Unexpected server error.'));
  };
}
