import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import type {
  DemoScenarioId,
  OrderResponse,
  OrderSourceData,
} from '../models/order.models';
import { ORDER_API_ENVIRONMENT } from './order-api.config';
import { parseOrderSourceData } from './local-order.parser';
import { buildLocalOrderResponse } from './local-order.transformer';

/**
 * EN: Loads the bundled order snapshot and applies client-side demo scenarios.
 * RU: Загружает встроенный снимок заявки и применяет клиентские демо-сценарии.
 */
@Injectable({ providedIn: 'root' })
export class LocalOrderService {
  private readonly http = inject(HttpClient);
  private readonly environment = inject(ORDER_API_ENVIRONMENT);
  private readonly source$ = this.http
    .get<unknown>(this.environment.staticOrderUrl)
    .pipe(
      map((input) => parseOrderSourceData(input)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

  /**
   * EN: Returns the fallback response for a scenario from ./assets/order.json.
   * RU: Возвращает fallback-ответ для сценария из ./assets/order.json.
   */
  getOrder(scenario: DemoScenarioId): Observable<OrderResponse> {
    return this.source$.pipe(
      map((source: OrderSourceData) => buildLocalOrderResponse(source, scenario)),
    );
  }
}
