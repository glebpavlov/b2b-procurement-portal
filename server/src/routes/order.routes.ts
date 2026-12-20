import { Router } from 'express';
import type { DemoScenarioId } from '../domain/order.types.js';
import { DEFAULT_SCENARIO, isDemoScenarioId } from '../domain/scenario.registry.js';
import type { OrderService } from '../services/order.service.js';
import { buildInvalidScenarioError } from '../http/api-error.js';

type ScenarioQueryResult =
  | { readonly valid: true; readonly scenario: DemoScenarioId }
  | { readonly valid: false };

function parseScenarioQuery(value: unknown): ScenarioQueryResult {
  if (value === undefined) {
    return { valid: true, scenario: DEFAULT_SCENARIO };
  }
  if (typeof value !== 'string' || !isDemoScenarioId(value)) {
    return { valid: false };
  }
  return { valid: true, scenario: value };
}

/**
 * EN: Creates the order router mounted at /api/order.
 * RU: Создаёт роутер заявки, монтируемый в /api/order.
 */
export function createOrderRouter(orderService: OrderService): Router {
  const router = Router();

  // EN: Returns the order for the requested demo scenario; unknown values are rejected with 400. | RU: Возвращает заявку для запрошенного демо-сценария; неизвестные значения отклоняются с 400.
  router.get('/', async (request, response) => {
    const scenarioQuery = parseScenarioQuery(request.query['scenario']);
    if (!scenarioQuery.valid) {
      response.status(400).json(buildInvalidScenarioError());
      return;
    }
    const orderResponse = await orderService.getOrder(scenarioQuery.scenario);
    response.status(200).json(orderResponse);
  });

  return router;
}
