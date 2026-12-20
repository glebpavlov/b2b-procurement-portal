import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import type { OrderData, OrderMeta } from '../../../../core/models/order.models';
import type { TranslationParams } from '../../../../core/i18n/i18n.types';
import { I18nService } from '../../../../core/services/i18n.service';
import { formatRublesFromKopecks } from '../../../../shared/utils/currency.util';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';

/**
 * EN: Modal explaining partial vs full approval before the customer confirms.
 * RU: Модальное окно с объяснением частичного и полного согласования перед подтверждением.
 */
@Component({
  selector: 'app-confirm-approval-dialog',
  imports: [ModalDialogComponent],
  templateUrl: './confirm-approval-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmApprovalDialogComponent {
  protected readonly i18n = inject(I18nService);

  /** EN: Current order data. / RU: Текущие данные заявки. */
  readonly order = input.required<OrderData>();
  /** EN: Server-computed order metadata. / RU: Вычисленные сервером метаданные заявки. */
  readonly meta = input.required<OrderMeta>();

  /** EN: Emitted with approval scope when confirmed. / RU: Событие подтверждения с областью согласования. */
  readonly confirmed = output<'partial' | 'full'>();
  /** EN: Emitted when the dialog is closed without confirmation. / RU: Событие закрытия без подтверждения. */
  readonly cancelled = output<void>();

  protected readonly isPartial = computed(() => this.meta().pendingCount > 0);
  protected readonly totalAmount = computed(() =>
    formatRublesFromKopecks(this.order().totalKopecks, this.i18n.locale()),
  );
  protected readonly bodyKey = computed(() =>
    this.isPartial() ? 'confirmModal.partialBody' : 'confirmModal.fullBody',
  );
  protected readonly hintKey = computed(() =>
    this.isPartial() ? 'confirmModal.partialHint' : 'confirmModal.fullHint',
  );
  protected readonly bodyParams = computed<TranslationParams>(() => ({
    matched: this.order().processedCount,
    pending: this.meta().pendingCount,
    total: this.order().totalCount,
    totalAmount: this.totalAmount(),
  }));

  protected confirm(): void {
    this.confirmed.emit(this.isPartial() ? 'partial' : 'full');
  }

  protected cancel(): void {
    this.cancelled.emit();
  }
}
