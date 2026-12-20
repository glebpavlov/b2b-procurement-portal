import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { PaymentStatus } from '../../../../core/models/order.models';
import { I18nService } from '../../../../core/services/i18n.service';
import {
  PAYMENT_DESCRIPTION_KEYS,
  PAYMENT_TITLE_KEYS,
} from '../../../../shared/utils/status-presentation.util';

interface PaymentToneConfig {
  readonly card: string;
  readonly badge: string;
  readonly dot: string;
}

const PAYMENT_TONES: Record<PaymentStatus, PaymentToneConfig> = {
  unpaid: {
    card: 'border-slate-300 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-900/60',
    badge:
      'border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200',
    dot: 'bg-slate-400',
  },
  invoice_issued: {
    card: 'border-sky-300 bg-sky-50/70 dark:border-sky-900 dark:bg-sky-950/30',
    badge:
      'border-sky-300 bg-white text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200',
    dot: 'bg-sky-500',
  },
  paid: {
    card: 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30',
    badge:
      'border-emerald-300 bg-white text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    dot: 'bg-emerald-500',
  },
};

/**
 * EN: Separate payment-status block visually distinct from order processing.
 * RU: Отдельный блок статуса оплаты, визуально независимый от обработки заявки.
 */
@Component({
  selector: 'app-payment-status-card',
  imports: [NgClass],
  templateUrl: './payment-status-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentStatusCardComponent {
  protected readonly i18n = inject(I18nService);

  /** EN: Current independent payment status. / RU: Текущий независимый статус оплаты. */
  readonly paymentStatus = input.required<PaymentStatus>();
  /** EN: Number of matched items. / RU: Количество подобранных позиций. */
  readonly matchedCount = input.required<number>();
  /** EN: Total number of items. / RU: Общее количество позиций. */
  readonly totalCount = input.required<number>();

  protected readonly title = computed(() =>
    this.i18n.t(PAYMENT_TITLE_KEYS[this.paymentStatus()]),
  );
  protected readonly description = computed(() => this.resolveDescription());
  protected readonly tone = computed(() => PAYMENT_TONES[this.paymentStatus()]);

  private resolveDescription(): string {
    const status = this.paymentStatus();
    const matched = this.matchedCount();
    const total = this.totalCount();
    // EN: With only part of the items matched, an unpaid order still has a preliminary invoice. | RU: При частичном подборе неоплаченная заявка уже имеет предварительный счёт.
    if (status === 'unpaid' && matched > 0 && matched < total) {
      return this.i18n.t('payment.unpaid.partialDescription', { matched, total });
    }
    return this.i18n.t(PAYMENT_DESCRIPTION_KEYS[status]);
  }
}
