import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FileOrderRepository, OrderRepositoryError } from '../src/data/order.repository.js';
import { InvalidOrderDataError, parseOrderSourceData } from '../src/domain/order.parser.js';
import { ORDER_FILE } from './test-context.js';

describe('order parser and file repository', () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
    tempDirs.length = 0;
  });

  async function writeTempOrder(content: string): Promise<string> {
    const dir = await mkdtemp(join(tmpdir(), 'plazma-order-'));
    tempDirs.push(dir);
    const filePath = join(dir, 'order.json');
    await writeFile(filePath, content, 'utf8');
    return filePath;
  }

  it('loads and validates the real data/order.json', async () => {
    const source = await new FileOrderRepository(ORDER_FILE).loadBaseOrder();
    expect(source.number).toBe('853933');
    expect(source.items).toHaveLength(10);
    expect(source.totalKopecks).toBe(13_178_600);
  });

  it('rejects malformed JSON with OrderRepositoryError', async () => {
    const filePath = await writeTempOrder('{ not valid json');
    const repository = new FileOrderRepository(filePath);
    await expect(repository.loadBaseOrder()).rejects.toThrow(OrderRepositoryError);
    await expect(repository.loadBaseOrder()).rejects.toThrow(/invalid JSON/);
  });

  it('rejects a missing file with OrderRepositoryError', async () => {
    const repository = new FileOrderRepository('/tmp/plazma-missing-order.json');
    await expect(repository.loadBaseOrder()).rejects.toThrow(OrderRepositoryError);
    await expect(repository.loadBaseOrder()).rejects.toThrow(/Unable to read/);
  });

  it('rejects schema violations with a descriptive error', async () => {
    const validRaw = await readFile(ORDER_FILE, 'utf8');
    const invalidRaw = validRaw.replace('"status": "matched"', '"status": "unknown"');
    const filePath = await writeTempOrder(invalidRaw);
    await expect(new FileOrderRepository(filePath).loadBaseOrder()).rejects.toThrow(
      /items\[0\]\.status/,
    );
  });

  it('validates unknown input directly', () => {
    expect(() => parseOrderSourceData(null)).toThrow(InvalidOrderDataError);
    expect(() => parseOrderSourceData({ number: '1' })).toThrow(InvalidOrderDataError);
    expect(() => parseOrderSourceData({ number: '1', items: 'nope' })).toThrow(
      /items must be an array/,
    );
  });
});
