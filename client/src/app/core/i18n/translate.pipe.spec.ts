import { TestBed } from '@angular/core/testing';
import { I18nService } from '../services/i18n.service';
import { TranslatePipe } from './translate.pipe';

describe('TranslatePipe', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [TranslatePipe] });
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('translates keys with params and reacts to locale changes', () => {
    const pipe = TestBed.inject(TranslatePipe);
    const i18n = TestBed.inject(I18nService);

    expect(pipe.transform('summary.progressValue', { matched: 9, total: 10 })).toBe('9 / 10');
    expect(pipe.transform('app.title')).toBe('Кабинет покупателя');

    i18n.setLocale('en');

    expect(pipe.transform('app.title')).toBe('Customer Cabinet');
    expect(pipe.transform('items.countLabel', { shown: 1, total: 10 })).toBe('1 of 10 shown');
  });
});
