import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { DemoScenarioId, OrderResponse } from '../../core/models/order.models';
import { OrderCabinetComponent } from './order-cabinet.component';
import {
  MOCK_ORDER_RESPONSE,
  MOCK_SCENARIO_RESPONSES,
} from '../../../testing/order.mock';
import {
  normalizedText,
  queryByTestId,
  requireByTestId,
  setInputValue,
  settle,
} from '../../../testing/dom.helpers';

function expectedOrderUrl(scenario: DemoScenarioId): (candidate: { url: string; params: { get(key: string): string | null } }) => boolean {
  return (candidate) =>
    candidate.url === '/api/order' && candidate.params.get('scenario') === scenario;
}

describe('OrderCabinetComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.lang = '';
    await TestBed.configureTestingModule({
      imports: [OrderCabinetComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.lang = '';
  });

  async function loadScenario(
    fixture: ComponentFixture<OrderCabinetComponent>,
    scenario: DemoScenarioId,
    response: OrderResponse = MOCK_SCENARIO_RESPONSES[scenario],
  ): Promise<void> {
    fixture.detectChanges();
    httpMock.expectOne(expectedOrderUrl(scenario)).flush(response);
    await settle(fixture);
  }

  async function createDefaultLoaded(): Promise<ComponentFixture<OrderCabinetComponent>> {
    const fixture = TestBed.createComponent(OrderCabinetComponent);
    await loadScenario(fixture, 'partial_matching');
    return fixture;
  }

  it('shows loading skeleton then renders the default partial_matching cabinet', async () => {
    const fixture = TestBed.createComponent(OrderCabinetComponent);
    fixture.detectChanges();

    expect(queryByTestId(fixture, 'order-skeleton')).not.toBeNull();
    expect(queryByTestId(fixture, 'cabinet-content')).toBeNull();

    httpMock.expectOne(expectedOrderUrl('partial_matching')).flush(MOCK_ORDER_RESPONSE);
    await settle(fixture);

    expect(queryByTestId(fixture, 'order-skeleton')).toBeNull();
    expect(normalizedText(requireByTestId(fixture, 'order-number'))).toBe('#853933');
    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('131 786,00 ₽');
    expect(normalizedText(requireByTestId(fixture, 'matched-progress'))).toBe('9 / 10');
    expect(normalizedText(requireByTestId(fixture, 'total-note'))).toContain('9 из 10');
    expect(normalizedText(requireByTestId(fixture, 'payment-status-badge'))).toBe('Не оплачено');
    expect(normalizedText(requireByTestId(fixture, 'payment-status-card'))).toContain(
      'Сформирован предварительный счёт на 9 из 10 позиций. Статус оплаты: не оплачено.',
    );
    expect(requireByTestId(fixture, 'processing-step-received').dataset['stepState']).toBe('completed');
    expect(requireByTestId(fixture, 'processing-step-matching').dataset['stepState']).toBe('current');
    expect(requireByTestId(fixture, 'processing-step-ready_for_approval').dataset['stepState']).toBe('upcoming');
    expect(normalizedText(requireByTestId(fixture, 'payer-card'))).toContain('ООО Учебный покупатель');
    expect(requireByTestId(fixture, 'invoice-download').getAttribute('href')).toBe('/api/order/invoice');
    expect(requireByTestId(fixture, 'invoice-open').getAttribute('href')).toBe('/api/order/invoice?inline=1');
    expect(normalizedText(requireByTestId(fixture, 'next-action-badge'))).toBe('Действий не требуется');

    const downloadButton = requireByTestId(fixture, 'invoice-download');
    const approvalButton = requireByTestId(fixture, 'confirm-approval');
    expect(normalizedText(approvalButton)).toBe('Согласовать доступные 9 позиций');
    expect(downloadButton.classList.contains('bg-slate-900')).toBe(true);
    expect(approvalButton.classList.contains('bg-slate-900')).toBe(false);
    expect(approvalButton.classList.contains('bg-white')).toBe(true);

    const statusHeader = requireByTestId(fixture, 'status-col-header');
    expect(statusHeader.classList.contains('w-[13%]')).toBe(true);
    expect(statusHeader.classList.contains('min-w-[8.75rem]')).toBe(true);
    expect(statusHeader.classList.contains('text-right')).toBe(true);
    expect(statusHeader.classList.contains('pr-3')).toBe(true);
    const statusBadge = requireByTestId(fixture, 'item-status-10');
    expect(statusBadge.classList.contains('whitespace-nowrap')).toBe(true);
    expect(statusBadge.classList.contains('shrink-0')).toBe(true);
  });

  it('renders the pending item with dashes and no zero price in invoice', async () => {
    const fixture = await createDefaultLoaded();

    for (const testId of ['item-row-10', 'item-card-10']) {
      const text = normalizedText(requireByTestId(fixture, testId));
      expect(text).toContain('Тройник DN160/110 45°');
      expect(text).toContain('Ожидает подбора');
      expect(text).toContain('Не включено в счёт');
      expect(text).toContain('—');
      expect(text).not.toContain('0,00');
      expect(text).not.toContain('0 ₽');
    }

    const matchedRow = normalizedText(requireByTestId(fixture, 'item-row-1'));
    expect(matchedRow).toContain('Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм');
    expect(matchedRow).toContain('DEMO-001');
    expect(matchedRow).toContain('2 038,00 ₽');
    expect(matchedRow).toContain('16 304,00 ₽');
  });

  it('filters items by search and status with empty state and reset', async () => {
    const fixture = await createDefaultLoaded();

    expect(normalizedText(requireByTestId(fixture, 'items-count'))).toBe('Показано 10 из 10');

    setInputValue(fixture, 'items-search', 'DEMO-009');
    fixture.detectChanges();
    expect(normalizedText(requireByTestId(fixture, 'items-count'))).toBe('Показано 1 из 10');
    expect(queryByTestId(fixture, 'item-row-9')).not.toBeNull();
    expect(queryByTestId(fixture, 'item-row-1')).toBeNull();

    requireByTestId(fixture, 'items-filter-pending').click();
    fixture.detectChanges();
    expect(queryByTestId(fixture, 'items-empty')).not.toBeNull();

    requireByTestId(fixture, 'items-reset-filters').click();
    fixture.detectChanges();
    expect(normalizedText(requireByTestId(fixture, 'items-count'))).toBe('Показано 10 из 10');
    const searchInput = requireByTestId(fixture, 'items-search');
    expect(searchInput instanceof HTMLInputElement ? searchInput.value : null).toBe('');

    requireByTestId(fixture, 'items-filter-pending').click();
    fixture.detectChanges();
    expect(normalizedText(requireByTestId(fixture, 'items-count'))).toBe('Показано 1 из 10');
    expect(queryByTestId(fixture, 'item-row-10')).not.toBeNull();
    expect(normalizedText(requireByTestId(fixture, 'items-filter-pending'))).toContain('1');
  });

  it('renders just_received without prices and disables invoice actions', async () => {
    const fixture = await createDefaultLoaded();

    requireByTestId(fixture, 'scenario-just_received').click();
    fixture.detectChanges();
    expect(queryByTestId(fixture, 'order-skeleton')).not.toBeNull();

    httpMock
      .expectOne(expectedOrderUrl('just_received'))
      .flush(MOCK_SCENARIO_RESPONSES.just_received);
    await settle(fixture);

    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('Ожидает оценки');
    expect(normalizedText(requireByTestId(fixture, 'matched-progress'))).toBe('0 / 10');
    expect(requireByTestId(fixture, 'processing-step-received').dataset['stepState']).toBe('current');
    expect(queryByTestId(fixture, 'invoice-download')).toBeNull();
    expect(queryByTestId(fixture, 'invoice-open')).toBeNull();
    const disabledInvoice = requireByTestId(fixture, 'invoice-download-disabled');
    expect(disabledInvoice instanceof HTMLButtonElement && disabledInvoice.disabled).toBe(true);
    expect(normalizedText(requireByTestId(fixture, 'invoice-disabled-note'))).toBe(
      'Счёт появится после того, как будут подобраны первые позиции.',
    );
    expect(normalizedText(requireByTestId(fixture, 'order-summary-card'))).not.toContain('0,00');
    const paymentCardText = normalizedText(requireByTestId(fixture, 'payment-status-card'));
    expect(paymentCardText).toContain('Счёт ещё не сформирован');
    expect(paymentCardText).not.toContain('предварительный');
  });

  it('opens partial approval dialog with explanation and shows toast on confirm', async () => {
    const fixture = await createDefaultLoaded();

    requireByTestId(fixture, 'confirm-approval').click();
    fixture.detectChanges();

    const body = normalizedText(requireByTestId(fixture, 'confirm-body'));
    expect(body).toContain('9 подобранных позиций');
    expect(body).toContain('131 786,00 ₽');
    expect(body).toContain('1');

    requireByTestId(fixture, 'confirm-cancel').click();
    fixture.detectChanges();
    expect(queryByTestId(fixture, 'confirm-body')).toBeNull();

    requireByTestId(fixture, 'confirm-approval').click();
    fixture.detectChanges();
    requireByTestId(fixture, 'confirm-submit').click();
    fixture.detectChanges();

    expect(queryByTestId(fixture, 'confirm-body')).toBeNull();
    expect(normalizedText(requireByTestId(fixture, 'toast'))).toContain(
      'Частичное согласование подтверждено (демо)',
    );
  });

  it('validates the manager question dialog and shows success toast', async () => {
    const fixture = await createDefaultLoaded();

    requireByTestId(fixture, 'ask-manager').click();
    fixture.detectChanges();
    requireByTestId(fixture, 'question-submit').click();
    fixture.detectChanges();

    expect(normalizedText(requireByTestId(fixture, 'question-error'))).toBe(
      'Введите сообщение для менеджера.',
    );

    setInputValue(fixture, 'question-input', 'Уточните срок отгрузки');
    fixture.detectChanges();
    expect(queryByTestId(fixture, 'question-error')).toBeNull();

    requireByTestId(fixture, 'question-submit').click();
    fixture.detectChanges();
    expect(queryByTestId(fixture, 'question-input')).toBeNull();
    expect(normalizedText(requireByTestId(fixture, 'toast'))).toContain(
      'Вопрос отправлен менеджеру (демо)',
    );
  });

  it('resets the demo back to partial_matching and notifies the user', async () => {
    const fixture = await createDefaultLoaded();

    requireByTestId(fixture, 'scenario-all_matched').click();
    httpMock
      .expectOne(expectedOrderUrl('all_matched'))
      .flush(MOCK_SCENARIO_RESPONSES.all_matched);
    await settle(fixture);
    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('137 586,00 ₽');
    const approvalButton = requireByTestId(fixture, 'confirm-approval');
    expect(normalizedText(approvalButton)).toBe('Подтвердить согласование');
    expect(approvalButton.classList.contains('bg-slate-900')).toBe(true);
    const downloadButton = requireByTestId(fixture, 'invoice-download');
    expect(downloadButton.classList.contains('bg-white')).toBe(true);
    expect(downloadButton.classList.contains('bg-slate-900')).toBe(false);

    requireByTestId(fixture, 'reset-demo').click();
    fixture.detectChanges();
    expect(normalizedText(requireByTestId(fixture, 'toast'))).toContain(
      'Демо сброшено к исходной заявке',
    );
    httpMock
      .expectOne(expectedOrderUrl('partial_matching'))
      .flush(MOCK_ORDER_RESPONSE);
    await settle(fixture);

    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('131 786,00 ₽');
    expect(requireByTestId(fixture, 'scenario-partial_matching').getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('switches UI language and theme while keeping raw catalog names intact', async () => {
    const fixture = await createDefaultLoaded();

    requireByTestId(fixture, 'locale-en').click();
    fixture.detectChanges();

    expect(document.documentElement.lang).toBe('en');
    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('RUB 131,786.00');
    expect(normalizedText(requireByTestId(fixture, 'order-items'))).toContain(
      'Product names and supplier data come from the Russian training dataset.',
    );
    expect(normalizedText(requireByTestId(fixture, 'item-row-1'))).toContain(
      'Труба НПВХ для наружной канализации SN4 Ду110, 3 м',
    );
    expect(normalizedText(requireByTestId(fixture, 'payment-status-badge'))).toBe('Unpaid');
    const approvalButton = requireByTestId(fixture, 'confirm-approval');
    expect(normalizedText(approvalButton)).toBe('Approve 9 matched items');
    expect(approvalButton.classList.contains('text-sm')).toBe(true);
    expect(approvalButton.classList.contains('font-semibold')).toBe(true);
    expect(requireByTestId(fixture, 'invoice-download').classList.contains('text-sm')).toBe(true);

    requireByTestId(fixture, 'theme-toggle').click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    requireByTestId(fixture, 'theme-toggle').click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('shows an error state and retries the active scenario', async () => {
    const fixture = TestBed.createComponent(OrderCabinetComponent);
    fixture.detectChanges();
    httpMock
      .expectOne(expectedOrderUrl('partial_matching'))
      .flush('error', { status: 500, statusText: 'Server Error' });
    await settle(fixture);

    const error = requireByTestId(fixture, 'order-error');
    expect(error.getAttribute('role')).toBe('alert');
    expect(normalizedText(error)).toContain('Не удалось загрузить заявку');

    requireByTestId(fixture, 'retry-load').click();
    fixture.detectChanges();
    httpMock.expectOne(expectedOrderUrl('partial_matching')).flush(MOCK_ORDER_RESPONSE);
    await settle(fixture);

    expect(queryByTestId(fixture, 'order-error')).toBeNull();
    expect(normalizedText(requireByTestId(fixture, 'order-total'))).toBe('131 786,00 ₽');
  });
});
