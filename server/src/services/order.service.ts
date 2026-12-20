import type { DemoScenarioId, OrderResponse } from '../domain/order.types.js';
import { buildOrderResponse } from '../domain/order.transformer.js';
import type { OrderRepository } from '../data/order.repository.js';

/**
 * EN: Application service composing repository loading and scenario transformation.
 * RU: Прикладной сервис, объединяющий загрузку из репозитория и преобразование сценария.
 */
export class OrderService {
  constructor(private readonly repository: OrderRepository) {}

  /**
   * EN: Returns the order response for the requested demo scenario.
   * RU: Возвращает ответ заявки для запрошенного демо-сценария.
   */
  async getOrder(scenarioId: DemoScenarioId): Promise<OrderResponse> {
    const source = await this.repository.loadBaseOrder();
    return buildOrderResponse(source, scenarioId);
  }
}
