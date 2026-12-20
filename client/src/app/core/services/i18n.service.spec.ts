import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n.service';

const STORAGE_KEY = 'order-cabinet.locale';

function createService(): I18nService {
  TestBed.configureTestingModule({});
  return TestBed.inject(I18nService);
}

describe('I18nService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    document.documentElement.lang = '';
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    document.documentElement.lang = '';
  });

  it('defaults to Russian and exposes registered locales', () => {
    const service = createService();

    expect(service.locale()).toBe('ru');
    expect(service.t('app.title')).toBe('Кабинет покупателя');
    expect(service.locales.map((locale) => locale.code)).toEqual(['ru', 'en']);
    expect(document.documentElement.lang).toBe('ru');
  });

  it('switches to English, translates keys and persists the choice', () => {
    const service = createService();

    service.setLocale('en');

    expect(service.locale()).toBe('en');
    expect(service.t('app.title')).toBe('Customer Cabinet');
    expect(service.t('summary.totalNoteFinal')).toBe(
      'All items are matched — the total is final.',
    );
    expect(service.t('summary.confirmApprovalPartial', { matched: 9 })).toBe(
      'Approve 9 matched items',
    );
    expect(
      service.t('payment.unpaid.partialDescription', { matched: 9, total: 10 }),
    ).toBe('Preliminary invoice issued for 9 of 10 items. Payment status: unpaid.');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('restores a persisted locale on a fresh service instance', () => {
    localStorage.setItem(STORAGE_KEY, 'en');

    const service = createService();

    expect(service.locale()).toBe('en');
    expect(service.t('header.resetDemo')).toBe('Reset demo');
    expect(document.documentElement.lang).toBe('en');
  });

  it('ignores unsupported stored locale values', () => {
    localStorage.setItem(STORAGE_KEY, 'de');

    const service = createService();

    expect(service.locale()).toBe('ru');
  });

  it('interpolates named params in both languages', () => {
    const service = createService();

    expect(service.t('summary.progressValue', { matched: 9, total: 10 })).toBe('9 / 10');
    expect(
      service.t('nextAction.matching.body', { matched: 9, total: 10, pending: 1 }),
    ).toContain('9 из 10');
    expect(service.t('nextAction.matching.body', { matched: 9, total: 10, pending: 1 })).toContain(
      '1',
    );

    service.setLocale('en');
    expect(
      service.t('nextAction.matching.body', { matched: 9, total: 10, pending: 1 }),
    ).toContain('Matched 9 of 10 items');
  });
});
