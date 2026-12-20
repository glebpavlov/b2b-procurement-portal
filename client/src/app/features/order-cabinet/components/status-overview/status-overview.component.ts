import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type {
  OrderData,
  OrderMeta,
  ProcessingStatus,
} from '../../../../core/models/order.models';
import type { ProcessingStepView, StepState } from '../../../../core/models/order-view.models';
import type { TranslationKey } from '../../../../core/i18n/i18n.types';
import { I18nService } from '../../../../core/services/i18n.service';
import {
  buildProcessingSteps,
  PROCESSING_DESCRIPTION_KEYS,
  PROCESSING_TITLE_KEYS,
  STEP_STATE_LABEL_KEYS,
} from '../../../../shared/utils/status-presentation.util';
import { PaymentStatusCardComponent } from '../payment-status-card/payment-status-card.component';

const STEP_CIRCLE_CLASSES: Record<StepState, string> = {
  completed:
    'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900',
  current:
    'border-slate-900 bg-white text-slate-900 ring-4 ring-slate-900/10 dark:border-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-100/10',
  upcoming:
    'border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500',
};

const STEP_CONNECTOR_CLASSES: Record<StepState, string> = {
  completed: 'bg-slate-900 dark:bg-slate-200',
  current: 'bg-slate-200 dark:bg-slate-700',
  upcoming: 'bg-slate-200 dark:bg-slate-800',
};

const STEP_TITLE_CLASSES: Record<StepState, string> = {
  completed: 'text-slate-700 dark:text-slate-300',
  current: 'text-slate-900 dark:text-slate-100',
  upcoming: 'text-slate-500 dark:text-slate-400',
};

const STEP_STATE_LABEL_CLASSES: Record<StepState, string> = {
  completed: 'text-slate-500 dark:text-slate-400',
  current: 'font-semibold text-slate-900 dark:text-slate-100',
  upcoming: 'text-slate-400 dark:text-slate-500',
};

/**
 * EN: Two-contour status section with processing timeline and separate payment block.
 * RU: Двухконтурный блок статусов с временной шкалой обработки и отдельным блоком оплаты.
 */
@Component({
  selector: 'app-status-overview',
  imports: [NgClass, PaymentStatusCardComponent],
  templateUrl: './status-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusOverviewComponent {
  protected readonly i18n = inject(I18nService);

  /** EN: Current order data. / RU: Текущие данные заявки. */
  readonly order = input.required<OrderData>();
  /** EN: Server-computed order metadata. / RU: Вычисленные сервером метаданные заявки. */
  readonly meta = input.required<OrderMeta>();

  protected readonly steps = computed<ProcessingStepView[]>(() =>
    buildProcessingSteps(this.order().processingStatus),
  );

  protected isLastStep(step: ProcessingStepView): boolean {
    return step.index === this.steps().length - 1;
  }

  protected stepTitleKey(status: ProcessingStatus): TranslationKey {
    return PROCESSING_TITLE_KEYS[status];
  }

  protected stepDescriptionKey(status: ProcessingStatus): TranslationKey {
    return PROCESSING_DESCRIPTION_KEYS[status];
  }

  protected stepStateLabelKey(state: StepState): TranslationKey {
    return STEP_STATE_LABEL_KEYS[state];
  }

  protected circleClasses(state: StepState): string {
    return STEP_CIRCLE_CLASSES[state];
  }

  protected connectorClasses(state: StepState): string {
    return STEP_CONNECTOR_CLASSES[state];
  }

  protected titleClasses(state: StepState): string {
    return STEP_TITLE_CLASSES[state];
  }

  protected stateLabelClasses(state: StepState): string {
    return STEP_STATE_LABEL_CLASSES[state];
  }
}
