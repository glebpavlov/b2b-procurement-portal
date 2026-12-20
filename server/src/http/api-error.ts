import type {
  DemoScenarioId,
} from '../domain/order.types.js';
import { DEMO_SCENARIO_IDS } from '../domain/order.types.js';

/**
 * EN: Standard error envelope returned by API routes.
 * RU: Стандартный конверт ошибки, возвращаемый API-маршрутами.
 */
export interface ApiErrorResponse {
  /** EN: Human-readable and machine-readable error details. / RU: Детали ошибки для человека и машины. */
  readonly error: {
    /** EN: Stable machine-readable error code. / RU: Стабильный машиночитаемый код ошибки. */
    readonly code: string;
    /** EN: Short diagnostic message. / RU: Краткое диагностическое сообщение. */
    readonly message: string;
    /** EN: Allowed scenario identifiers for INVALID_SCENARIO. / RU: Допустимые идентификаторы сценариев для INVALID_SCENARIO. */
    readonly allowedScenarios?: DemoScenarioId[];
  };
}

/**
 * EN: Builds the 400 response body for an unknown scenario query value.
 * RU: Формирует тело ответа 400 для неизвестного значения query-параметра scenario.
 */
export function buildInvalidScenarioError(): ApiErrorResponse {
  return {
    error: {
      code: 'INVALID_SCENARIO',
      message: 'Unknown scenario. Use one of the allowedScenarios values.',
      allowedScenarios: [...DEMO_SCENARIO_IDS],
    },
  };
}
