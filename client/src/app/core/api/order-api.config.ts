import { DOCUMENT } from '@angular/common';
import { InjectionToken, inject } from '@angular/core';

/** EN: Hostname used by the static GitHub Pages deployment. / RU: Имя хоста статического развёртывания GitHub Pages. */
export const GITHUB_PAGES_HOST = 'glebpavlov.github.io';

/** EN: Full-stack Docker API origin used by the GitHub Pages client. / RU: Origin full-stack Docker API, используемый клиентом GitHub Pages. */
export const GITHUB_PAGES_API_BASE_URL = 'https://cabinet.185-230-143-66.sslip.io:9443/api';

/** EN: Relative static order snapshot URL for the GitHub Pages fallback. / RU: Относительный URL статического снимка заявки для fallback на GitHub Pages. */
export const STATIC_ORDER_URL = './assets/order.json';

/** EN: Relative static invoice URL for the GitHub Pages fallback. / RU: Относительный URL статического счёта для fallback на GitHub Pages. */
export const STATIC_INVOICE_URL = './assets/invoice-demo.pdf';

/** EN: Maximum time to wait for the remote API before using the static fallback. / RU: Максимальное ожидание удалённого API перед переходом на статический fallback. */
export const REMOTE_API_TIMEOUT_MS = 2500;

/**
 * EN: Resolved API environment for the current host.
 * RU: Определённое окружение API для текущего хоста.
 */
export interface OrderApiEnvironment {
  /** EN: API base URL including /api. / RU: Базовый URL API вместе с /api. */
  readonly apiBaseUrl: string;
  /** EN: Whether the client is served from GitHub Pages. / RU: Признак клиента, размещённого на GitHub Pages. */
  readonly isGitHubPages: boolean;
  /** EN: Relative static order snapshot URL. / RU: Относительный URL статического снимка заявки. */
  readonly staticOrderUrl: string;
  /** EN: Relative static invoice URL. / RU: Относительный URL статического счёта. */
  readonly staticInvoiceUrl: string;
}

/**
 * EN: Chooses the API strategy from the browser hostname.
 * RU: Выбирает стратегию API по имени хоста браузера.
 */
export function resolveOrderApiEnvironment(hostname: string): OrderApiEnvironment {
  // EN: GitHub Pages is static, so it calls the Docker API directly and can fall back to bundled assets. | RU: GitHub Pages статичен, поэтому обращается к Docker API напрямую и может перейти на встроенные ассеты.
  if (hostname === GITHUB_PAGES_HOST) {
    return {
      apiBaseUrl: GITHUB_PAGES_API_BASE_URL,
      isGitHubPages: true,
      staticOrderUrl: STATIC_ORDER_URL,
      staticInvoiceUrl: STATIC_INVOICE_URL,
    };
  }
  // EN: Docker, VPS, and localhost keep same-origin relative /api requests. | RU: Docker, VPS и localhost сохраняют same-origin относительные запросы /api.
  return {
    apiBaseUrl: '/api',
    isGitHubPages: false,
    staticOrderUrl: STATIC_ORDER_URL,
    staticInvoiceUrl: STATIC_INVOICE_URL,
  };
}

/**
 * EN: Injection token with the API environment resolved from the current document host.
 * RU: Токен внедрения с окружением API, определённым по хосту текущего документа.
 */
export const ORDER_API_ENVIRONMENT = new InjectionToken<OrderApiEnvironment>(
  'ORDER_API_ENVIRONMENT',
  {
    providedIn: 'root',
    factory: () => resolveOrderApiEnvironment(inject(DOCUMENT).location.hostname),
  },
);
