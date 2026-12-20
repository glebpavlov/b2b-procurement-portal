import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp } from './test-context.js';

const app = createTestApp();
const GITHUB_PAGES_ORIGIN = 'https://glebpavlov.github.io';

describe('API CORS', () => {
  it('allows the GitHub Pages origin for API GET requests', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', GITHUB_PAGES_ORIGIN)
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBe(GITHUB_PAGES_ORIGIN);
    expect(response.headers['access-control-allow-methods']).toBe('GET, OPTIONS');
    expect(response.headers['access-control-allow-headers']).toBe('Content-Type');
    expect(response.headers['vary']).toContain('Origin');
  });

  it('answers CORS preflight requests with 204', async () => {
    const response = await request(app)
      .options('/api/order')
      .set('Origin', GITHUB_PAGES_ORIGIN)
      .set('Access-Control-Request-Method', 'GET')
      .expect(204);

    expect(response.headers['access-control-allow-origin']).toBe(GITHUB_PAGES_ORIGIN);
    expect(response.headers['access-control-allow-methods']).toBe('GET, OPTIONS');
    expect(response.text).toBe('');
  });

  it('allows local development origins', async () => {
    const localhostResponse = await request(app)
      .get('/api/order')
      .set('Origin', 'http://localhost:4200')
      .expect(200);
    const loopbackResponse = await request(app)
      .get('/api/order')
      .set('Origin', 'http://127.0.0.1:4200')
      .expect(200);

    expect(localhostResponse.headers['access-control-allow-origin']).toBe(
      'http://localhost:4200',
    );
    expect(loopbackResponse.headers['access-control-allow-origin']).toBe(
      'http://127.0.0.1:4200',
    );
  });

  it('does not add CORS headers for untrusted origins', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://example.com')
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
