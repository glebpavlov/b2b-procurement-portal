import type { Locale } from '../../core/i18n/i18n.types';
import { getLocaleDefinition } from '../../core/i18n/locale.registry';

interface CurrencyLayout {
  readonly symbol: string;
  readonly decimalSeparator: string;
  readonly currencyFirst: boolean;
}

const NBSP = '\u00A0';

function resolveCurrencyLayout(intlLocale: string): CurrencyLayout {
  const parts = new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).formatToParts(0);
  const currencyIndex = parts.findIndex((part) => part.type === 'currency');
  const integerIndex = parts.findIndex((part) => part.type === 'integer');
  return {
    symbol: parts.find((part) => part.type === 'currency')?.value ?? 'RUB',
    decimalSeparator: parts.find((part) => part.type === 'decimal')?.value ?? '.',
    currencyFirst: currencyIndex < integerIndex,
  };
}

/**
 * EN: Formats kopecks as rubles without floating-point division, honoring the active locale.
 * RU: Форматирует копейки в рубли без деления с плавающей точкой, с учётом активной локали.
 */
export function formatRublesFromKopecks(kopecks: number | null, locale: Locale): string {
  if (kopecks === null || !Number.isFinite(kopecks)) {
    return '—';
  }
  const intlLocale = getLocaleDefinition(locale).intlLocale;
  const layout = resolveCurrencyLayout(intlLocale);
  // EN: Split integer kopecks into whole rubles and a two-digit fraction to avoid float inaccuracies. | RU: Делим целые копейки на рубли и двузначную дробную часть, избегая неточностей float.
  const normalized = Math.trunc(kopecks);
  const sign = normalized < 0 ? '-' : '';
  const absolute = Math.abs(normalized);
  const rubles = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, '0');
  const groupedRubles = new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 }).format(rubles);
  const amount = `${sign}${groupedRubles}${layout.decimalSeparator}${fraction}`;
  return layout.currencyFirst ? `${layout.symbol}${NBSP}${amount}` : `${amount}${NBSP}${layout.symbol}`;
}
