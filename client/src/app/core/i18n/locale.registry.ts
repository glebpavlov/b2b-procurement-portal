import type { Locale, TranslationDictionary } from './i18n.types';
import { SUPPORTED_LOCALES } from './i18n.types';
import { EN_DICTIONARY } from './locales/en';
import { RU_DICTIONARY } from './locales/ru';

/**
 * EN: Metadata and dictionary registered for a single locale.
 * RU: Метаданные и словарь, зарегистрированные для одной локали.
 */
export interface LocaleDefinition {
  /** EN: Locale code. / RU: Код локали. */
  readonly code: Locale;
  /** EN: Short label shown in the language switcher. / RU: Короткая подпись в переключателе языка. */
  readonly label: string;
  /** EN: BCP 47 tag used by Intl formatters. / RU: Тег BCP 47 для форматтеров Intl. */
  readonly intlLocale: string;
  /** EN: Translation dictionary. / RU: Словарь переводов. */
  readonly dictionary: TranslationDictionary;
}

/**
 * EN: Registry of all locales. Adding a language means adding a dictionary and one entry here.
 * RU: Реестр всех локалей. Для добавления языка достаточно добавить словарь и одну запись сюда.
 */
export const LOCALE_REGISTRY: Record<Locale, LocaleDefinition> = {
  ru: {
    code: 'ru',
    label: 'RU',
    intlLocale: 'ru-RU',
    dictionary: RU_DICTIONARY,
  },
  en: {
    code: 'en',
    label: 'EN',
    intlLocale: 'en-US',
    dictionary: EN_DICTIONARY,
  },
};

/**
 * EN: Ordered locale definitions for UI switchers.
 * RU: Упорядоченный список локалей для переключателей интерфейса.
 */
export const LOCALE_DEFINITIONS: readonly LocaleDefinition[] = SUPPORTED_LOCALES.map(
  (code) => LOCALE_REGISTRY[code],
);

/**
 * EN: Returns registry metadata for a locale code.
 * RU: Возвращает метаданные реестра для кода локали.
 */
export function getLocaleDefinition(locale: Locale): LocaleDefinition {
  return LOCALE_REGISTRY[locale];
}

/**
 * EN: Runtime guard checking whether a stored string is a supported locale code.
 * RU: Runtime-проверка, является ли строка поддерживаемым кодом локали.
 */
export function isLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.some((locale) => locale === value);
}
