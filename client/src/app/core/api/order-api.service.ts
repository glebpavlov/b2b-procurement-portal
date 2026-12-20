import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import type { Observable } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import type { DemoScenarioId, OrderResponse } from '../models/order.models';
import { DEFAULT_SCENARIO } from '../models/order.models';
import {
  ORDER_API_ENVIRONMENT,
  REMOTE_API_TIMEOUT_MS,
  type OrderApiEnvironment,
} from './order-api.config';
import { LocalOrderService } from './local-order.service';

/** EN: Active source of order data. / RU: Активный источник данных заявки. */
export type OrderDataSource = 'api' | 'static';

/**
 * EN: HTTP client for the order cabinet API with a static GitHub Pages fallback.
 * RU: HTTP-клиент API кабинета покупателя со статическим fallback для GitHub Pages.
 */
@Injectable({ providedIn: 'root' })
export class OrderApiService {
  private readonly http = inject(HttpClient);
  private readonly environment: OrderApiEnvironment = inject(ORDER_API_ENVIRONMENT);
  private readonly localOrder = inject(LocalOrderService);
  private readonly activeSource = signal<OrderDataSource>('api');

  /** EN: Current data source, exposed for diagnostics and tests. / RU: Текущий источник данных для диагностики и тестов. */
  readonly dataSource = this.activeSource.asReadonly();
  /** EN: Reactive invoice download URL. / RU: Реактивный URL скачивания счёта. */
  readonly invoiceDownloadUrl = computed(() => this.buildInvoiceUrl(false));
  /** EN: Reactive inline invoice URL. / RU: Реактивный inline-URL счёта. */
  readonly invoiceInlineUrl = computed(() => this.buildInvoiceUrl(true));

  /**
   * EN: Loads the order for the selected demo scenario.
   * RU: Загружает заявку для выбранного демо-сценария.
   */
  getOrder(scenario: DemoScenarioId = DEFAULT_SCENARIO): Observable<OrderResponse> {
    // EN: Docker, VPS, and localhost always use same-origin /api. | RU: Docker, VPS и localhost всегда используют same-origin /api.
    if (!this.environment.isGitHubPages) {
      return this.getApiOrder(scenario);
    }
    // EN: Once the static fallback is active, scenario switches stay local and instant. | RU: После активации статического fallback переключение сценариев остаётся локальным и мгновенным.
    if (this.activeSource() === 'static') {
      return this.getStaticOrder(scenario);
    }
    return this.getApiOrder(scenario).pipe(
      timeout({ each: REMOTE_API_TIMEOUT_MS }),
      catchError(() => this.getStaticOrder(scenario)),
    );
  }

  /**
   * EN: Builds the invoice PDF URL; inline=1 opens it in the browser instead of downloading.
   * RU: Формирует URL PDF-счёта; inline=1 открывает его в браузере вместо скачивания.
   */
  getInvoiceUrl(inline = false): string {
    return this.buildInvoiceUrl(inline);
  }

  private getApiOrder(scenario: DemoScenarioId): Observable<OrderResponse> {
    const params = new HttpParams().set('scenario', scenario);
    return this.http.get<OrderResponse>(`${this.environment.apiBaseUrl}/order`, { params });
  }

  private getStaticOrder(scenario: DemoScenarioId): Observable<OrderResponse> {
    this.activeSource.set('static');
    return this.localOrder.getOrder(scenario);
  }

  private buildInvoiceUrl(inline: boolean): string {
    if (this.activeSource() === 'static') {
      return this.environment.staticInvoiceUrl;
    }
    const suffix = inline ? '?inline=1' : '';
    return `${this.environment.apiBaseUrl}/order/invoice${suffix}`;
  }
}
