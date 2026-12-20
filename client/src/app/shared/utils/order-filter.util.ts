import type { OrderItem } from '../../core/models/order.models';
import type { ItemFilterState, OrderItemCounts } from '../../core/models/order-view.models';
import type { Locale } from '../../core/i18n/i18n.types';
import { getLocaleDefinition } from '../../core/i18n/locale.registry';

function normalizeQuery(value: string, locale: Locale): string {
  const intlLocale = getLocaleDefinition(locale).intlLocale;
  return value.trim().toLocaleLowerCase(intlLocale);
}

function matchesStatus(item: OrderItem, status: ItemFilterState['status']): boolean {
  return status === 'all' || item.status === status;
}

function matchesQuery(item: OrderItem, normalizedQuery: string, locale: Locale): boolean {
  if (normalizedQuery.length === 0) {
    return true;
  }
  const searchableFields = [item.clientName, item.supplierName ?? '', item.supplierSku ?? ''];
  return searchableFields.some((field) => normalizeQuery(field, locale).includes(normalizedQuery));
}

/**
 * EN: Filters order items by status and a case-insensitive search across names and SKU.
 * RU: Фильтрует позиции заявки по статусу и регистронезависимому поиску по названиям и артикулу.
 */
export function filterOrderItems(
  items: readonly OrderItem[],
  state: ItemFilterState,
  locale: Locale,
): OrderItem[] {
  const normalizedQuery = normalizeQuery(state.query, locale);
  return items.filter(
    (item) => matchesStatus(item, state.status) && matchesQuery(item, normalizedQuery, locale),
  );
}

/**
 * EN: Counts order items by matching status for filter tabs.
 * RU: Подсчитывает позиции заявки по статусу подбора для вкладок фильтра.
 */
export function countOrderItems(items: readonly OrderItem[]): OrderItemCounts {
  let matched = 0;
  for (const item of items) {
    if (item.status === 'matched') {
      matched += 1;
    }
  }
  return { all: items.length, matched, pending: items.length - matched };
}
