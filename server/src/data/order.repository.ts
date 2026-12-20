import { readFile } from 'node:fs/promises';
import type { OrderSourceData } from '../domain/order.types.js';
import { InvalidOrderDataError, parseOrderSourceData } from '../domain/order.parser.js';

/**
 * EN: Abstraction for loading the base order snapshot.
 * RU: Абстракция для загрузки базового снимка заявки.
 */
export interface OrderRepository {
  /** EN: Loads and validates the base order snapshot. / RU: Загружает и проверяет базовый снимок заявки. */
  loadBaseOrder(): Promise<OrderSourceData>;
}

/**
 * EN: Infrastructure error raised when the order file cannot be read or validated.
 * RU: Инфраструктурная ошибка, возникающая при чтении или проверке файла заявки.
 */
export class OrderRepositoryError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'OrderRepositoryError';
  }
}

/**
 * EN: File-backed order repository reading JSON from disk and validating its schema.
 * RU: Файловый репозиторий заявки, читающий JSON с диска и проверяющий его схему.
 */
export class FileOrderRepository implements OrderRepository {
  constructor(private readonly filePath: string) {}

  /**
   * EN: Reads data/order.json, parses JSON and validates the domain schema.
   * RU: Читает data/order.json, разбирает JSON и проверяет доменную схему.
   */
  async loadBaseOrder(): Promise<OrderSourceData> {
    const rawText = await this.readFileText();
    const parsed = this.parseJson(rawText);
    return this.validate(parsed);
  }

  private async readFileText(): Promise<string> {
    try {
      return await readFile(this.filePath, 'utf8');
    } catch (error) {
      throw new OrderRepositoryError(`Unable to read order file: ${this.filePath}`, { cause: error });
    }
  }

  private parseJson(rawText: string): unknown {
    try {
      const parsed: unknown = JSON.parse(rawText);
      return parsed;
    } catch (error) {
      throw new OrderRepositoryError(`Order file contains invalid JSON: ${this.filePath}`, {
        cause: error,
      });
    }
  }

  private validate(input: unknown): OrderSourceData {
    try {
      return parseOrderSourceData(input);
    } catch (error) {
      if (error instanceof InvalidOrderDataError) {
        throw new OrderRepositoryError(`Invalid order data: ${error.message}`, { cause: error });
      }
      throw error;
    }
  }
}
