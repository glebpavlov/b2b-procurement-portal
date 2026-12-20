import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import type { TranslationKey } from '../../../../core/i18n/i18n.types';
import type { ItemStatus, OrderItem } from '../../../../core/models/order.models';
import type { ItemFilterState, ItemStatusFilter } from '../../../../core/models/order-view.models';
import { I18nService } from '../../../../core/services/i18n.service';
import { formatRublesFromKopecks } from '../../../../shared/utils/currency.util';
import { readInputValue } from '../../../../shared/utils/dom.util';
import {
  countOrderItems,
  filterOrderItems,
} from '../../../../shared/utils/order-filter.util';
import {
  FILTER_LABEL_KEYS,
  FILTER_OPTIONS,
} from '../../../../shared/utils/status-presentation.util';

const ITEM_STATUS_LABEL_KEYS: Record<ItemStatus, TranslationKey> = {
  matched: 'items.statusMatched',
  pending: 'items.statusPending',
};

const ITEM_STATUS_BADGE_CLASSES: Record<ItemStatus, string> = {
  matched:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200',
  pending:
    'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
};

const ITEM_STATUS_DOT_CLASSES: Record<ItemStatus, string> = {
  matched: 'bg-emerald-500',
  pending: 'bg-amber-500',
};

/**
 * EN: Order items section with search, status filters, desktop table and mobile cards.
 * RU: Раздел позиций заявки с поиском, фильтром статусов, таблицей на десктопе и карточками на мобильных.
 */
@Component({
  selector: 'app-order-items',
  imports: [NgClass],
  templateUrl: './order-items.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly filterOptions = FILTER_OPTIONS;

  /** EN: All order items to display. / RU: Все отображаемые позиции заявки. */
  readonly items = input.required<readonly OrderItem[]>();

  protected readonly query = signal('');
  protected readonly statusFilter = signal<ItemStatusFilter>('all');
  protected readonly counts = computed(() => countOrderItems(this.items()));
  protected readonly filteredItems = computed(() =>
    filterOrderItems(
      this.items(),
      this.filterState(),
      this.i18n.locale(),
    ),
  );

  constructor() {
    // EN: Reset filters when a different scenario supplies new items. | RU: Сбрасываем фильтры, когда новый сценарий передаёт другие позиции.
    effect(() => {
      this.items();
      this.resetFilters();
    });
  }

  private filterState(): ItemFilterState {
    return { query: this.query(), status: this.statusFilter() };
  }

  protected onSearchInput(event: Event): void {
    this.query.set(readInputValue(event));
  }

  protected setStatusFilter(status: ItemStatusFilter): void {
    this.statusFilter.set(status);
  }

  protected resetFilters(): void {
    this.query.set('');
    this.statusFilter.set('all');
  }

  protected filterLabelKey(filter: ItemStatusFilter): TranslationKey {
    return FILTER_LABEL_KEYS[filter];
  }

  protected countFor(filter: ItemStatusFilter): number {
    return this.counts()[filter];
  }

  protected filterTabClasses(filter: ItemStatusFilter): string {
    const base =
      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors';
    if (filter === this.statusFilter()) {
      return `${base} border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900`;
    }
    return `${base} border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white`;
  }

  protected isPending(item: OrderItem): boolean {
    return item.status === 'pending';
  }

  protected statusLabelKey(status: ItemStatus): TranslationKey {
    return ITEM_STATUS_LABEL_KEYS[status];
  }

  protected statusBadgeClasses(status: ItemStatus): string {
    return ITEM_STATUS_BADGE_CLASSES[status];
  }

  protected statusDotClasses(status: ItemStatus): string {
    return ITEM_STATUS_DOT_CLASSES[status];
  }

  protected quantityDisplay(item: OrderItem): string {
    return `${item.quantity} ${item.unit}`;
  }

  protected unitPriceDisplay(item: OrderItem): string {
    return formatRublesFromKopecks(item.unitPriceKopecks, this.i18n.locale());
  }

  protected lineTotalDisplay(item: OrderItem): string {
    return formatRublesFromKopecks(item.lineTotalKopecks, this.i18n.locale());
  }

  protected etaDisplay(item: OrderItem): string {
    return item.shippingEta ?? '—';
  }

  protected rowClasses(item: OrderItem): string {
    if (this.isPending(item)) {
      return 'bg-amber-50/50 dark:bg-amber-950/15';
    }
    return 'bg-white dark:bg-slate-900/40';
  }
}
