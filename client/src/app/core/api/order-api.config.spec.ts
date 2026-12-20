import { describe, expect, it } from 'vitest';
import {
  GITHUB_PAGES_API_BASE_URL,
  STATIC_INVOICE_URL,
  STATIC_ORDER_URL,
  resolveOrderApiEnvironment,
} from './order-api.config';

describe('resolveOrderApiEnvironment', () => {
  it('uses the Docker API and static fallback on GitHub Pages', () => {
    expect(resolveOrderApiEnvironment('glebpavlov.github.io')).toEqual({
      apiBaseUrl: GITHUB_PAGES_API_BASE_URL,
      isGitHubPages: true,
      staticOrderUrl: STATIC_ORDER_URL,
      staticInvoiceUrl: STATIC_INVOICE_URL,
    });
  });

  it('keeps relative /api for localhost and the Docker/VPS host', () => {
    for (const hostname of ['localhost', '127.0.0.1', 'cabinet.185-230-143-66.sslip.io']) {
      expect(resolveOrderApiEnvironment(hostname)).toEqual({
        apiBaseUrl: '/api',
        isGitHubPages: false,
        staticOrderUrl: STATIC_ORDER_URL,
        staticInvoiceUrl: STATIC_INVOICE_URL,
      });
    }
  });
});
