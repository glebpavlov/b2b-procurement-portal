import { Router } from 'express';

/**
 * EN: Creates the health-check router mounted at /api/health.
 * RU: Создаёт роутер проверки состояния, монтируемый в /api/health.
 */
export function createHealthRouter(): Router {
  const router = Router();

  // EN: Lightweight liveness probe for hosting and smoke checks. | RU: Лёгкая проверка доступности для хостинга и smoke-тестов.
  router.get('/', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  return router;
}
