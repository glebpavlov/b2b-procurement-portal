import type { TranslationParams } from '../../core/i18n/i18n.types';

/**
 * EN: Replaces {name} placeholders in a translation template with provided params.
 * RU: Заменяет плейсхолдеры {name} в шаблоне перевода переданными параметрами.
 */
export function interpolateTemplate(template: string, params?: TranslationParams): string {
  if (params === undefined) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match: string, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}
