import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { DemoScenarioId, OrderResponse } from '../models/order.models';
import { DEFAULT_SCENARIO } from '../models/order.models';

/**
 * EN: HTTP client for the order cabinet API.
 * RU: HTTP-клиент для API кабинета покупателя.
 */
@Injectable({ providedIn: 'root' })
export class OrderApiService {
  private readonly http = inject(HttpClient);
  private readonly orderUrl = '/api/order';
  private readonly invoiceUrl = '/api/order/invoice';

  /**
   * EN: Loads the order for the selected demo scenario.
   * RU: Загружает заявку для выбранного демо-сценария.
   */
  getOrder(scenario: DemoScenarioId = DEFAULT_SCENARIO): Observable<OrderResponse> {
    const params = new HttpParams().set('scenario', scenario);
    return this.http.get<OrderResponse>(this.orderUrl, { params });
  }

  /**
   * EN: Builds the invoice PDF URL; inline=1 opens it in the browser instead of downloading.
   * RU: Формирует URL PDF-счёта; inline=1 открывает его в браузере вместо скачивания.
   */
  getInvoiceUrl(inline = false): string {
    return inline ? `${this.invoiceUrl}?inline=1` : this.invoiceUrl;
  }
}
