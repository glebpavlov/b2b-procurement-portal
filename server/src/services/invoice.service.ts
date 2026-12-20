import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import type { Readable } from 'node:stream';

/**
 * EN: Streaming descriptor of an invoice PDF ready to be sent over HTTP.
 * RU: Потоковый дескриптор PDF-счёта, готовый к отправке по HTTP.
 */
export interface InvoiceFile {
  /** EN: Readable PDF stream. / RU: Читаемый поток PDF. */
  readonly stream: Readable;
  /** EN: File size in bytes. / RU: Размер файла в байтах. */
  readonly contentLength: number;
  /** EN: Download file name. / RU: Имя файла для скачивания. */
  readonly filename: string;
}

/**
 * EN: Raised when the invoice PDF is missing on disk.
 * RU: Возникает, когда PDF-счёт отсутствует на диске.
 */
export class InvoiceFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Invoice file not found: ${filePath}`);
    this.name = 'InvoiceFileNotFoundError';
  }
}

/**
 * EN: Service that opens the invoice PDF as a stream with metadata for HTTP headers.
 * RU: Сервис, открывающий PDF-счёт как поток с метаданными для HTTP-заголовков.
 */
export class InvoiceService {
  constructor(
    private readonly invoicePath: string,
    private readonly downloadFilename: string,
  ) {}

  /**
   * EN: Opens the invoice PDF for streaming; translates ENOENT into a domain error.
   * RU: Открывает PDF-счёт для потоковой передачи; преобразует ENOENT в доменную ошибку.
   */
  async openInvoice(): Promise<InvoiceFile> {
    try {
      // EN: stat() guarantees the file exists and yields Content-Length before streaming starts. | RU: stat() гарантирует наличие файла и даёт Content-Length до начала потоковой передачи.
      const fileStats = await stat(this.invoicePath);
      return {
        stream: createReadStream(this.invoicePath),
        contentLength: fileStats.size,
        filename: this.downloadFilename,
      };
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
        throw new InvoiceFileNotFoundError(this.invoicePath);
      }
      throw error;
    }
  }
}
