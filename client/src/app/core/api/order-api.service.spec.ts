import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OrderApiService } from './order-api.service';
import type { DemoScenarioId, OrderResponse } from '../models/order.models';
import {
  GITHUB_PAGES_API_BASE_URL,
  ORDER_API_ENVIRONMENT,
  STATIC_INVOICE_URL,
  STATIC_ORDER_URL,
} from './order-api.config';
import { MOCK_ORDER_RESPONSE, MOCK_SCENARIO_RESPONSES } from '../../../testing/order.mock';

function expectOrderRequest(
  httpMock: HttpTestingController,
  url: string,
  scenario: DemoScenarioId,
) {
  return httpMock.expectOne(
    (candidate) =>
      candidate.url === url && candidate.params.get('scenario') === scenario,
  );
}

describe('OrderApiService (same-origin API)', () => {
  let service: OrderApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrderApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('requests /api/order with the default scenario', () => {
    const responses: OrderResponse[] = [];
    service.getOrder().subscribe((response) => responses.push(response));

    const request = expectOrderRequest(httpMock, '/api/order', 'partial_matching');
    expect(request.request.method).toBe('GET');
    request.flush(MOCK_ORDER_RESPONSE);

    expect(responses).toEqual([MOCK_ORDER_RESPONSE]);
  });

  it('passes the selected scenario and builds invoice URLs', () => {
    service.getOrder('all_matched').subscribe();

    const request = expectOrderRequest(httpMock, '/api/order', 'all_matched');
    request.flush(MOCK_SCENARIO_RESPONSES.all_matched);

    expect(service.getInvoiceUrl()).toBe('/api/order/invoice');
    expect(service.getInvoiceUrl(true)).toBe('/api/order/invoice?inline=1');
    expect(service.dataSource()).toBe('api');
  });
});

describe('OrderApiService (GitHub Pages fallback)', () => {
  let service: OrderApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ORDER_API_ENVIRONMENT,
          useValue: {
            apiBaseUrl: GITHUB_PAGES_API_BASE_URL,
            isGitHubPages: true,
            staticOrderUrl: STATIC_ORDER_URL,
            staticInvoiceUrl: STATIC_INVOICE_URL,
          },
        },
      ],
    });
    service = TestBed.inject(OrderApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('uses the remote Docker API when it responds in time', () => {
    const responses: OrderResponse[] = [];
    service.getOrder('all_matched').subscribe((response) => responses.push(response));

    expectOrderRequest(
      httpMock,
      `${GITHUB_PAGES_API_BASE_URL}/order`,
      'all_matched',
    ).flush(MOCK_SCENARIO_RESPONSES.all_matched);

    expect(responses[0]?.order.totalKopecks).toBe(13_758_600);
    expect(service.dataSource()).toBe('api');
    expect(service.getInvoiceUrl()).toBe(`${GITHUB_PAGES_API_BASE_URL}/order/invoice`);
    expect(service.getInvoiceUrl(true)).toBe(
      `${GITHUB_PAGES_API_BASE_URL}/order/invoice?inline=1`,
    );
  });

  it('falls back to the bundled JSON and local invoice when the API fails', () => {
    const responses: OrderResponse[] = [];
    service.getOrder('partial_matching').subscribe((response) => responses.push(response));

    expectOrderRequest(
      httpMock,
      `${GITHUB_PAGES_API_BASE_URL}/order`,
      'partial_matching',
    ).flush('blocked', { status: 0, statusText: 'Network error' });

    httpMock.expectOne(STATIC_ORDER_URL).flush(MOCK_ORDER_RESPONSE.order);

    expect(responses[0]?.order.totalKopecks).toBe(13_178_600);
    expect(service.dataSource()).toBe('static');
    expect(service.getInvoiceUrl()).toBe(STATIC_INVOICE_URL);
    expect(service.getInvoiceUrl(true)).toBe(STATIC_INVOICE_URL);

    const scenarioResponses: OrderResponse[] = [];
    service
      .getOrder('all_matched')
      .subscribe((response) => scenarioResponses.push(response));

    httpMock.expectNone(
      (candidate) => candidate.url === `${GITHUB_PAGES_API_BASE_URL}/order`,
    );
    expect(scenarioResponses[0]?.order.totalKopecks).toBe(13_758_600);
  });
});
