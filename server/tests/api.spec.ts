import { statSync } from 'node:fs';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { DEMO_SCENARIO_IDS } from '../src/domain/order.types.js';
import { createTestApp, INVOICE_FILE } from './test-context.js';

const app = createTestApp();

const API_SCENARIOS = [
  {
    scenario: 'partial_matching',
    processingStatus: 'matching',
    paymentStatus: 'unpaid',
    processedCount: 9,
    totalKopecks: 13_178_600,
    matchedCount: 9,
    pendingCount: 1,
    isTotalFinal: false,
    requiresCustomerAction: false,
  },
  {
    scenario: 'just_received',
    processingStatus: 'received',
    paymentStatus: 'unpaid',
    processedCount: 0,
    totalKopecks: 0,
    matchedCount: 0,
    pendingCount: 10,
    isTotalFinal: false,
    requiresCustomerAction: false,
  },
  {
    scenario: 'all_matched',
    processingStatus: 'ready_for_approval',
    paymentStatus: 'invoice_issued',
    processedCount: 10,
    totalKopecks: 13_758_600,
    matchedCount: 10,
    pendingCount: 0,
    isTotalFinal: true,
    requiresCustomerAction: true,
  },
  {
    scenario: 'confirmed_and_paid',
    processingStatus: 'confirmed',
    paymentStatus: 'paid',
    processedCount: 10,
    totalKopecks: 13_758_600,
    matchedCount: 10,
    pendingCount: 0,
    isTotalFinal: true,
    requiresCustomerAction: false,
  },
] as const;

describe('GET /api/health', () => {
  it('returns ok status', async () => {
    const response = await request(app).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});

describe('GET /api/order', () => {
  it('returns partial_matching by default', async () => {
    const response = await request(app).get('/api/order').expect(200);
    expect(response.body).toMatchObject({
      scenario: 'partial_matching',
      order: {
        number: '853933',
        processingStatus: 'matching',
        paymentStatus: 'unpaid',
        processedCount: 9,
        totalCount: 10,
        totalKopecks: 13_178_600,
        currency: 'RUB',
      },
      meta: {
        matchedCount: 9,
        pendingCount: 1,
        isTotalFinal: false,
        requiresCustomerAction: false,
      },
    });
  });

  for (const scenario of API_SCENARIOS) {
    it(`returns exact data for scenario=${scenario.scenario}`, async () => {
      const response = await request(app)
        .get('/api/order')
        .query({ scenario: scenario.scenario })
        .expect(200);

      expect(response.body).toMatchObject({
        scenario: scenario.scenario,
        order: {
          number: '853933',
          processingStatus: scenario.processingStatus,
          paymentStatus: scenario.paymentStatus,
          processedCount: scenario.processedCount,
          totalCount: 10,
          totalKopecks: scenario.totalKopecks,
          currency: 'RUB',
        },
        meta: {
          matchedCount: scenario.matchedCount,
          pendingCount: scenario.pendingCount,
          isTotalFinal: scenario.isTotalFinal,
          requiresCustomerAction: scenario.requiresCustomerAction,
        },
      });
    });
  }

  it('rejects an unknown scenario with 400 and allowed scenarios', async () => {
    const response = await request(app)
      .get('/api/order')
      .query({ scenario: 'unknown_scenario' })
      .expect(400);

    expect(response.body).toMatchObject({
      error: {
        code: 'INVALID_SCENARIO',
        allowedScenarios: [...DEMO_SCENARIO_IDS],
      },
    });
    expect(response.body).toHaveProperty('error.message', expect.any(String));
  });

  it('rejects repeated scenario query parameters with 400', async () => {
    await request(app)
      .get('/api/order?scenario=all_matched&scenario=confirmed_and_paid')
      .expect(400);
  });

  it('rejects an empty scenario value with 400', async () => {
    await request(app).get('/api/order?scenario=').expect(400);
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const response = await request(app).get('/api/does-not-exist').expect(404);
    expect(response.body).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });
});

describe('GET /api/order/invoice', () => {
  it('streams the PDF as an attachment with correct headers', async () => {
    const expectedSize = statSync(INVOICE_FILE).size;
    const response = await request(app).get('/api/order/invoice').expect(200);

    expect(response.headers['content-type']).toContain('application/pdf');
    expect(response.headers['content-disposition']).toBe(
      'attachment; filename="invoice-demo.pdf"',
    );
    expect(response.headers['content-length']).toBe(String(expectedSize));

    const body: unknown = response.body;
    expect(Buffer.isBuffer(body)).toBe(true);
    if (Buffer.isBuffer(body)) {
      expect(body.length).toBe(expectedSize);
      expect(body.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    }
  });

  it('returns inline disposition when inline=1 is provided', async () => {
    const response = await request(app)
      .get('/api/order/invoice')
      .query({ inline: '1' })
      .expect(200);

    expect(response.headers['content-type']).toContain('application/pdf');
    expect(response.headers['content-disposition']).toBe(
      'inline; filename="invoice-demo.pdf"',
    );
  });
});
