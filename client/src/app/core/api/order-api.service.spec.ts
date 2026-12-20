import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OrderApiService } from './order-api.service';
import type { OrderResponse } from '../models/order.models';
import { MOCK_ORDER_RESPONSE } from '../../../testing/order.mock';

describe('OrderApiService', () => {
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

    const request = httpMock.expectOne(
      (candidate) =>
        candidate.url === '/api/order' && candidate.params.get('scenario') === 'partial_matching',
    );
    expect(request.request.method).toBe('GET');
    request.flush(MOCK_ORDER_RESPONSE);

    expect(responses).toEqual([MOCK_ORDER_RESPONSE]);
  });

  it('passes the selected scenario and builds invoice URLs', () => {
    service.getOrder('all_matched').subscribe();

    const request = httpMock.expectOne(
      (candidate) =>
        candidate.url === '/api/order' && candidate.params.get('scenario') === 'all_matched',
    );
    request.flush({ ...MOCK_ORDER_RESPONSE, scenario: 'all_matched' });

    expect(service.getInvoiceUrl()).toBe('/api/order/invoice');
    expect(service.getInvoiceUrl(true)).toBe('/api/order/invoice?inline=1');
  });
});
