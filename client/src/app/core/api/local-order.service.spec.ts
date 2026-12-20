import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DEMO_SCENARIO_IDS, type DemoScenarioId } from '../models/order.models';
import { MOCK_ORDER_RESPONSE } from '../../../testing/order.mock';
import { LocalOrderService } from './local-order.service';
import { ORDER_API_ENVIRONMENT } from './order-api.config';

describe('LocalOrderService', () => {
  it('loads the bundled snapshot once and applies all four scenarios', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ORDER_API_ENVIRONMENT,
          useValue: {
            apiBaseUrl: '/api',
            isGitHubPages: true,
            staticOrderUrl: './assets/order.json',
            staticInvoiceUrl: './assets/invoice-demo.pdf',
          },
        },
      ],
    });
    const service = TestBed.inject(LocalOrderService);
    const httpMock = TestBed.inject(HttpTestingController);
    const results = new Map<DemoScenarioId, number>();
    const statuses = new Map<DemoScenarioId, string>();

    for (const scenario of DEMO_SCENARIO_IDS) {
      service.getOrder(scenario).subscribe((response) => {
        results.set(scenario, response.order.totalKopecks);
        statuses.set(scenario, response.order.processingStatus);
      });
    }

    const request = httpMock.expectOne('./assets/order.json');
    expect(request.request.method).toBe('GET');
    request.flush(MOCK_ORDER_RESPONSE.order);
    httpMock.verify();

    expect(results).toEqual(
      new Map<DemoScenarioId, number>([
        ['partial_matching', 13_178_600],
        ['just_received', 0],
        ['all_matched', 13_758_600],
        ['confirmed_and_paid', 13_758_600],
      ]),
    );
    expect(statuses).toEqual(
      new Map<DemoScenarioId, string>([
        ['partial_matching', 'matching'],
        ['just_received', 'received'],
        ['all_matched', 'ready_for_approval'],
        ['confirmed_and_paid', 'confirmed'],
      ]),
    );
  });
});
