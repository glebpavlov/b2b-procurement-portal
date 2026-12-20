import type { RequestHandler } from 'express';

const GITHUB_PAGES_ORIGIN = 'https://glebpavlov.github.io';
const LOCAL_DEV_ORIGIN_PATTERN = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/;
const ALLOWED_METHODS = 'GET, OPTIONS';
const ALLOWED_HEADERS = 'Content-Type';
const PREFLIGHT_MAX_AGE_SECONDS = '600';

function isAllowedOrigin(origin: string): boolean {
  return origin === GITHUB_PAGES_ORIGIN || LOCAL_DEV_ORIGIN_PATTERN.test(origin);
}

/**
 * EN: Adds CORS headers for the GitHub Pages client and local development origins on /api routes.
 * RU: Добавляет CORS-заголовки для клиента GitHub Pages и локальной разработки на маршрутах /api.
 */
export function createCorsMiddleware(): RequestHandler {
  return (request, response, next) => {
    const origin = request.get('origin');
    if (origin === undefined || !isAllowedOrigin(origin)) {
      next();
      return;
    }

    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Access-Control-Allow-Methods', ALLOWED_METHODS);
    response.setHeader('Access-Control-Allow-Headers', ALLOWED_HEADERS);
    response.setHeader('Access-Control-Max-Age', PREFLIGHT_MAX_AGE_SECONDS);
    // EN: Responses vary by Origin so proxies never reuse a CORS header for another origin. | RU: Ответы зависят от Origin, чтобы прокси не переиспользовал CORS-заголовок для другого источника.
    response.setHeader('Vary', 'Origin');

    if (request.method === 'OPTIONS') {
      response.status(204).end();
      return;
    }

    next();
  };
}
