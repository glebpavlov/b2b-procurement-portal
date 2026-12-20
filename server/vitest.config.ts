import { defineConfig } from 'vitest/config';

/**
 * EN: Vitest configuration for server unit and API integration tests.
 * RU: Конфигурация Vitest для серверных модульных и API интеграционных тестов.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts'],
    clearMocks: true,
    restoreMocks: true,
  },
});
