import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_PORT = 3000;
const DEFAULT_INVOICE_FILENAME = 'invoice-demo.pdf';

/**
 * EN: Runtime configuration resolved from environment variables with project defaults.
 * RU: Конфигурация времени выполнения из переменных окружения со значениями проекта по умолчанию.
 */
export interface AppConfig {
  /** EN: HTTP port (default 3000). / RU: HTTP-порт (по умолчанию 3000). */
  readonly port: number;
  /** EN: Order JSON file path. / RU: Путь к JSON-файлу заявки. */
  readonly orderFile: string;
  /** EN: Invoice PDF file path. / RU: Путь к PDF-файлу счёта. */
  readonly invoiceFile: string;
  /** EN: Invoice download filename. / RU: Имя файла счёта для скачивания. */
  readonly invoiceFilename: string;
  /** EN: Built Angular static directory. / RU: Директория статики собранного Angular. */
  readonly clientDistDir: string;
}

function parsePort(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim() === '') {
    return DEFAULT_PORT;
  }
  const port = Number(rawValue);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error(`Invalid PORT value: ${rawValue}`);
  }
  return port;
}

function resolveFromEnv(rawValue: string | undefined, fallback: string): string {
  if (rawValue === undefined || rawValue.trim() === '') {
    return fallback;
  }
  return resolve(rawValue);
}

function toProjectPath(relativePath: string): string {
  // EN: Both src/config.ts and compiled dist/config.js sit two levels below the repository root. | RU: И src/config.ts, и собранный dist/config.js находятся на два уровня ниже корня репозитория.
  return fileURLToPath(new URL(`../../${relativePath}`, import.meta.url));
}

/**
 * EN: Resolves application configuration from the provided environment.
 * RU: Определяет конфигурацию приложения из переданного окружения.
 */
export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const dataDir = resolveFromEnv(env['DATA_DIR'], toProjectPath('data'));
  const clientDistDir = resolveFromEnv(
    env['CLIENT_DIST_DIR'],
    toProjectPath('client/dist/client/browser'),
  );
  return {
    port: parsePort(env['PORT']),
    orderFile: join(dataDir, 'order.json'),
    invoiceFile: join(dataDir, DEFAULT_INVOICE_FILENAME),
    invoiceFilename: env['INVOICE_FILENAME'] ?? DEFAULT_INVOICE_FILENAME,
    clientDistDir,
  };
}
