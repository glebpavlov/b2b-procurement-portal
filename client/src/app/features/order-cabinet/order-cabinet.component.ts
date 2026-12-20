import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { OrderApiService } from '../../core/api/order-api.service';
import type {
  DemoScenarioId,
  OrderResponse,
} from '../../core/models/order.models';
import { DEFAULT_SCENARIO } from '../../core/models/order.models';
import type { ActiveDialog, LoadState } from '../../core/models/order-view.models';
import { I18nService } from '../../core/services/i18n.service';
import { ToastService } from '../../core/services/toast.service';
import { copyTextToClipboard } from '../../shared/utils/clipboard.util';
import { CabinetHeaderComponent } from './components/cabinet-header/cabinet-header.component';
import { ConfirmApprovalDialogComponent } from './components/confirm-approval-dialog/confirm-approval-dialog.component';
import { NextActionCardComponent } from './components/next-action-card/next-action-card.component';
import { OrderItemsComponent } from './components/order-items/order-items.component';
import { OrderSkeletonComponent } from './components/order-skeleton/order-skeleton.component';
import { OrderSummaryCardComponent } from './components/order-summary-card/order-summary-card.component';
import { PayerCardComponent } from './components/payer-card/payer-card.component';
import { QuestionDialogComponent } from './components/question-dialog/question-dialog.component';
import { ScenarioSwitcherComponent } from './components/scenario-switcher/scenario-switcher.component';
import { StatusOverviewComponent } from './components/status-overview/status-overview.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';

/**
 * EN: Main order cabinet screen orchestrating API loading, scenarios, dialogs and toasts.
 * RU: Главный экран кабинета покупателя, управляющий загрузкой API, сценариями, диалогами и уведомлениями.
 */
@Component({
  selector: 'app-order-cabinet',
  imports: [
    CabinetHeaderComponent,
    ScenarioSwitcherComponent,
    OrderSkeletonComponent,
    StatusOverviewComponent,
    NextActionCardComponent,
    OrderSummaryCardComponent,
    PayerCardComponent,
    OrderItemsComponent,
    ConfirmApprovalDialogComponent,
    QuestionDialogComponent,
    ToastContainerComponent,
  ],
  templateUrl: './order-cabinet.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderCabinetComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly orderApi = inject(OrderApiService);
  protected readonly i18n = inject(I18nService);
  private readonly toastService = inject(ToastService);

  protected readonly activeScenario = signal<DemoScenarioId>(DEFAULT_SCENARIO);
  protected readonly loadState = signal<LoadState>('loading');
  protected readonly response = signal<OrderResponse | null>(null);
  protected readonly activeDialog = signal<ActiveDialog>('none');

  ngOnInit(): void {
    this.loadOrder(DEFAULT_SCENARIO);
  }

  protected selectScenario(scenario: DemoScenarioId): void {
    this.loadOrder(scenario);
  }

  protected retryLoad(): void {
    this.loadOrder(this.activeScenario());
  }

  protected resetDemo(): void {
    this.closeDialog();
    this.loadOrder(DEFAULT_SCENARIO);
    this.toastService.show('info', this.i18n.t('toast.demoReset'));
  }

  protected async copyOrderNumber(): Promise<void> {
    const number = this.response()?.order.number;
    if (number === undefined) {
      return;
    }
    // EN: Clipboard API is async; toast reflects actual success or browser denial. | RU: Clipboard API асинхронен; тост показывает фактический успех или отказ браузера.
    const copied = await copyTextToClipboard(this.document, number);
    this.showToast(copied ? 'success' : 'error', copied ? 'toast.copySuccess' : 'toast.copyFailed');
  }

  protected openConfirmDialog(): void {
    this.activeDialog.set('confirm');
  }

  protected openQuestionDialog(): void {
    this.activeDialog.set('question');
  }

  protected closeDialog(): void {
    this.activeDialog.set('none');
  }

  protected confirmApproval(scope: 'partial' | 'full'): void {
    this.closeDialog();
    const key = scope === 'partial' ? 'toast.approvalPartial' : 'toast.approvalFull';
    this.toastService.show('success', this.i18n.t(key));
  }

  protected submitQuestion(message: string): void {
    // EN: Prototype keeps responses client-side; non-empty message is guaranteed by dialog validation. | RU: Прототип обрабатывает ответ на клиенте; непустое сообщение гарантировано валидацией диалога.
    if (message.trim().length === 0) {
      return;
    }
    this.closeDialog();
    this.toastService.show('success', this.i18n.t('toast.questionSent'));
  }

  private loadOrder(scenario: DemoScenarioId): void {
    this.activeScenario.set(scenario);
    this.loadState.set('loading');
    this.orderApi.getOrder(scenario).subscribe({
      next: (result) => this.applyOrder(result),
      error: () => this.handleLoadError(),
    });
  }

  private applyOrder(result: OrderResponse): void {
    this.response.set(result);
    this.loadState.set('ready');
  }

  private handleLoadError(): void {
    this.response.set(null);
    this.loadState.set('error');
  }

  private showToast(tone: 'success' | 'error' | 'info', key: Parameters<I18nService['t']>[0]): void {
    this.toastService.show(tone, this.i18n.t(key));
  }
}
