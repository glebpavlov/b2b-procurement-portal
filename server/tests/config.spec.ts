import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';

describe('config', () => {
  it('uses project defaults when env is empty', () => {
    const config = loadConfig({});
    expect(config.port).toBe(3000);
    expect(config.orderFile).toMatch(/\/data\/order\.json$/);
    expect(config.invoiceFile).toMatch(/\/data\/invoice-demo\.pdf$/);
    expect(config.invoiceFilename).toBe('invoice-demo.pdf');
    expect(config.clientDistDir).toMatch(/\/client\/dist\/client\/browser$/);
  });

  it('respects PORT, DATA_DIR, CLIENT_DIST_DIR and INVOICE_FILENAME', () => {
    const config = loadConfig({
      PORT: '4100',
      DATA_DIR: '/srv/order-cabinet/data',
      CLIENT_DIST_DIR: '/srv/order-cabinet/public',
      INVOICE_FILENAME: 'invoice-853933.pdf',
    });
    expect(config.port).toBe(4100);
    expect(config.orderFile).toBe('/srv/order-cabinet/data/order.json');
    expect(config.invoiceFile).toBe('/srv/order-cabinet/data/invoice-demo.pdf');
    expect(config.invoiceFilename).toBe('invoice-853933.pdf');
    expect(config.clientDistDir).toBe('/srv/order-cabinet/public');
  });

  it('rejects invalid PORT values', () => {
    expect(() => loadConfig({ PORT: 'abc' })).toThrow(/Invalid PORT/);
    expect(() => loadConfig({ PORT: '70000' })).toThrow(/Invalid PORT/);
  });
});
