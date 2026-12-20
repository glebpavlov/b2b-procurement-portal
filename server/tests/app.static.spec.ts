import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestApp } from './test-context.js';

describe('production static serving and SPA fallback', () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
    tempDirs.length = 0;
  });

  async function createClientDist(): Promise<string> {
    const dir = await mkdtemp(join(tmpdir(), 'plazma-client-'));
    tempDirs.push(dir);
    await writeFile(join(dir, 'index.html'), '<html><body>Order Cabinet SPA</body></html>');
    return dir;
  }

  it('serves index.html for root and client-side routes while keeping API JSON', async () => {
    const app = createTestApp(await createClientDist());

    const rootResponse = await request(app).get('/').expect(200);
    expect(rootResponse.headers['content-type']).toContain('text/html');
    expect(rootResponse.text).toContain('Order Cabinet SPA');

    const spaResponse = await request(app).get('/orders/853933').expect(200);
    expect(spaResponse.text).toContain('Order Cabinet SPA');

    const apiResponse = await request(app).get('/api/order?scenario=all_matched').expect(200);
    expect(apiResponse.body).toMatchObject({ scenario: 'all_matched' });

    const missingApiResponse = await request(app).get('/api/missing').expect(404);
    expect(missingApiResponse.body).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });

  it('skips static hosting when the client build directory does not exist', async () => {
    const app = createTestApp('/tmp/plazma-nonexistent-client-dist');
    const response = await request(app).get('/').expect(404);
    expect(response.body).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });
});
