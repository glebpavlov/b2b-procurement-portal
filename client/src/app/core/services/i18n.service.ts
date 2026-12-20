import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import type { Locale, TranslationKey, TranslationParams } from '../i18n/i18n.types';
import {
  getLocaleDefinition,
  isLocale,
  LOCALE_DEFINITIONS,
} from '../i18n/locale.registry';
import { interpolateTemplate } from '../../shared/utils/interpolate.util';
import { readLocalStorage, writeLocalStorage } from '../../shared/utils/storage.util';

const LOCALE_STORAGE_KEY = 'order-cabinet.locale';
const DEFAULT_LOCALE: Locale = 'ru';

/**
 * EN: Signal-based i18n service with localStorage persistence and extensible locale registry.
 * RU: Сервис i18n на Signals с сохранением в localStorage и расширяемым реестром локалей.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly currentLocale = signal<Locale>(this.resolveInitialLocale());

  /** EN: Active locale signal. / RU: Сигнал активной локали. */
  readonly locale = this.currentLocale.asReadonly();
  /** EN: Available locale definitions. / RU: Доступные определения локалей. */
  readonly locales = LOCALE_DEFINITIONS;
  /** EN: Active locale definition. / RU: Определение активной локали. */
  readonly activeDefinition = computed(() => getLocaleDefinition(this.currentLocale()));

  constructor() {
    this.applyDocumentLanguage(this.currentLocale());
  }

  /**
   * EN: Switches the active locale and persists the choice.
   * RU: Переключает активную локаль и сохраняет выбор.
   */
  setLocale(locale: Locale): void {
    this.currentLocale.set(locale);
    // EN: Persist locale choice so it survives page reloads. | RU: Сохраняем выбор локали, чтобы он пережил перезагрузку страницы.
    writeLocalStorage(this.document, LOCALE_STORAGE_KEY, locale);
    this.applyDocumentLanguage(locale);
  }

  /**
   * EN: Returns the translation for a key with optional {name} parameter interpolation.
   * RU: Возвращает перевод по ключу с необязательной подстановкой параметров {name}.
   */
  t(key: TranslationKey, params?: TranslationParams): string {
    const template = this.dictionary()[key];
    return interpolateTemplate(template, params);
  }

  private dictionary(): Record<TranslationKey, string> {
    return this.activeDefinition().dictionary;
  }

  private resolveInitialLocale(): Locale {
    const stored = readLocalStorage(this.document, LOCALE_STORAGE_KEY);
    if (stored !== null && isLocale(stored)) {
      return stored;
    }
    return DEFAULT_LOCALE;
  }

  private applyDocumentLanguage(locale: Locale): void {
    this.document.documentElement.lang = locale;
  }
}
