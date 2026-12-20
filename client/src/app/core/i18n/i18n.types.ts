import { RU_DICTIONARY } from './locales/ru';

/**
 * EN: Supported locale codes. Add a code here and register it in the locale registry to add a language.
 * RU: Поддерживаемые коды локалей. Добавьте код сюда и зарегистрируйте его в реестре локалей, чтобы добавить язык.
 */
export const SUPPORTED_LOCALES = ['ru', 'en'] as const;

/**
 * EN: Locale code supported by the application.
 * RU: Код локали, поддерживаемый приложением.
 */
export type Locale = (typeof SUPPORTED_LOCALES)[number];

/**
 * EN: Parameters interpolated into translation templates as {name}.
 * RU: Параметры, подставляемые в шаблоны переводов в виде {name}.
 */
export type TranslationParams = Readonly<Record<string, string | number>>;

/**
 * EN: Literal union of all translation keys derived from the primary RU dictionary.
 * RU: Литеральный union всех ключей переводов, выведенный из основного словаря RU.
 */
export type TranslationKey = keyof typeof RU_DICTIONARY;

/**
 * EN: Contract every locale dictionary must satisfy.
 * RU: Контракт, которому должен соответствовать каждый словарь локали.
 */
export type TranslationDictionary = Readonly<Record<TranslationKey, string>>;
