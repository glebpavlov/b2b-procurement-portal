import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { MOCK_ORDER_RESPONSE, MOCK_SCENARIO_RESPONSES } from '../testing/order.mock';
import {
  normalizedText,
  queryByTestId,
  requireByTestId,
  settle,
} from '../testing/dom.helpers';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  function createLoadedApp(): Promise<ComponentFixture<App>> {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const request = httpMock.expectOne(
      (candidate) =>
        candidate.url === '/api/order' && candidate.params.get('scenario') === 'partial_matching',
    );
    expect(request.request.method).toBe('GET');
    request.flush(MOCK_ORDER_RESPONSE);
    return settle(fixture).then(() => fixture);
  }

  it('creates the app and loads the default partial_matching order', async () => {
    const fixture = await createLoadedApp();

    expect(normalizedText(requireByTestId(fixture, 'order-number'))).toBe('#853933');
    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('131 786,00 ₽');
  });

  it('shows an error state and retries the request', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock
      .expectOne((candidate) => candidate.url === '/api/order')
      .flush('error', { status: 500, statusText: 'Server Error' });
    await settle(fixture);

    expect(normalizedText(queryByTestId(fixture, 'order-error'))).toContain(
      'Не удалось загрузить заявку',
    );

    requireByTestId(fixture, 'retry-load').click();
    httpMock
      .expectOne(
        (candidate) =>
          candidate.url === '/api/order' &&
          candidate.params.get('scenario') === 'partial_matching',
      )
      .flush(MOCK_ORDER_RESPONSE);
    await settle(fixture);

    expect(queryByTestId(fixture, 'order-error')).toBeNull();
    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('131 786,00 ₽');
  });

  it('switches scenarios from the scenario bar', async () => {
    const fixture = await createLoadedApp();

    requireByTestId(fixture, 'scenario-all_matched').click();
    httpMock
      .expectOne(
        (candidate) =>
          candidate.url === '/api/order' &&
          candidate.params.get('scenario') === 'all_matched',
      )
      .flush(MOCK_SCENARIO_RESPONSES.all_matched);
    await settle(fixture);

    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('137 586,00 ₽');
    expect(requireByTestId(fixture, 'payment-status-badge').textContent).toContain(
      'Счёт сформирован',
    );
  });
});
