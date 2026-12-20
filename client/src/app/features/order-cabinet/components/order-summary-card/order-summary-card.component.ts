import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { OrderApiService } from '../../../../core/api/order-api.service';
import type { Locale, TranslationKey, TranslationParams } from '../../../../core/i18n/i18n.types';
import type {
  DemoScenarioId,
  OrderData,
  OrderMeta,
} from '../../../../core/models/order.models';
import { I18nService } from '../../../../core/services/i18n.service';
import { formatRublesFromKopecks } from '../../../../shared/utils/currency.util';
import {
  canConfirmApproval,
  canDownloadInvoice,
  getProgressPercent,
} from '../../../../shared/utils/status-presentation.util';

interface TotalNoteView {
  readonly key: TranslationKey;
  readonly params: TranslationParams;
}

const PRIMARY_ACTION_TONE =
  'bg-slate-900 text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white';
const SECONDARY_ACTION_TONE =
  'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800';

/**
 * EN: Order total, matched progress, invoice links and customer actions card.
 * RU: Карточка итога заявки, прогресса подбора, ссылок на счёт и действий покупателя.
 */
@Component({
  selector: 'app-order-summary-card',
  imports: [NgClass],
  templateUrl: './order-summary-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderSummaryCardComponent {
  protected readonly i18n = inject(I18nService);
  private readonly orderApi = inject(OrderApiService);

  /** EN: Current order data. / RU: Текущие данные заявки. */
  readonly order = input.required<OrderData>();
  /** EN: Server-computed order metadata. / RU: Вычисленные сервером метаданные заявки. */
  readonly meta = input.required<OrderMeta>();
  /** EN: Active demo scenario id. / RU: Идентификатор активного демо-сценария. */
  readonly scenario = input.required<DemoScenarioId>();

  /** EN: Emitted when the customer starts approval confirmation. / RU: Событие запуска подтверждения согласования. */
  readonly confirmApprovalRequested = output<void>();
  /** EN: Emitted when the customer opens the manager question dialog. / RU: Событие открытия диалога вопроса менеджеру. */
  readonly askManagerRequested = output<void>();

  protected readonly invoiceDownloadUrl = this.orderApi.getInvoiceUrl();
  protected readonly invoiceInlineUrl = this.orderApi.getInvoiceUrl(true);
  protected readonly canDownload = computed(() => canDownloadInvoice(this.order()));
  protected readonly canConfirm = computed(() =>
    canConfirmApproval(this.scenario(), this.order()),
  );
  protected readonly isPartialApproval = computed(
    () => this.order().processedCount < this.order().totalCount,
  );
  protected readonly approvalLabel = computed(() =>
    this.isPartialApproval()
      ? this.i18n.t('summary.confirmApprovalPartial', {
          matched: this.order().processedCount,
        })
      : this.i18n.t('summary.confirmApproval'),
  );
  protected readonly invoiceDownloadTone = computed(() =>
    // EN: When partial matching, downloading the preliminary invoice is the primary action. | RU: При частичном подборе скачивание предварительного счёта — главное действие.
    this.isPartialApproval() ? PRIMARY_ACTION_TONE : SECONDARY_ACTION_TONE,
  );
  protected readonly approvalTone = computed(() =>
    // EN: Only full approval in all_matched gets the primary filled treatment. | RU: Основной залитой стиль получает только полное согласование в all_matched.
    this.isPartialApproval() ? SECONDARY_ACTION_TONE : PRIMARY_ACTION_TONE,
  );
  protected readonly progressPercent = computed(() =>
    getProgressPercent(this.order().processedCount, this.order().totalCount),
  );
  protected readonly hasPricedItems = computed(() => this.order().processedCount > 0);
  protected readonly totalDisplay = computed(() => {
    const order = this.order();
    if (!this.hasPricedItems()) {
      return this.i18n.t('summary.totalUnavailable');
    }
    // EN: Total is always derived from integer kopecks to avoid float drift. | RU: Итог всегда считается из целых копеек, без погрешностей float.
    return formatRublesFromKopecks(order.totalKopecks, this.locale());
  });
  protected readonly totalNote = computed<TotalNoteView>(() => this.resolveTotalNote());

  protected locale(): Locale {
    return this.i18n.locale();
  }

  private resolveTotalNote(): TotalNoteView {
    const order = this.order();
    if (!this.hasPricedItems()) {
      return { key: 'summary.totalNoteEmpty', params: {} };
    }
    if (this.meta().isTotalFinal) {
      return { key: 'summary.totalNoteFinal', params: {} };
    }
    return {
      key: 'summary.totalNotePartial',
      params: { matched: order.processedCount, total: order.totalCount },
    };
  }

  protected requestConfirm(): void {
    this.confirmApprovalRequested.emit();
  }

  protected requestManagerQuestion(): void {
    this.askManagerRequested.emit();
  }

  protected progressBarClasses(): string {
    return this.hasPricedItems()
      ? 'h-full rounded-full bg-slate-900 transition-[width] dark:bg-slate-100'
      : 'h-full rounded-full bg-slate-300 dark:bg-slate-700';
  }
}
