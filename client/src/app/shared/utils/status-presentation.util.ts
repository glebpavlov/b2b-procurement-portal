import type {
  DemoScenarioId,
  OrderData,
  OrderMeta,
  PaymentStatus,
  ProcessingStatus,
} from '../../core/models/order.models';
import type {
  ItemStatusFilter,
  ProcessingStepView,
  StepState,
} from '../../core/models/order-view.models';
import type { TranslationKey, TranslationParams } from '../../core/i18n/i18n.types';

/** EN: Translation keys describing one demo scenario. / RU: Ключи переводов с описанием демо-сценария. */
export interface ScenarioPresentation {
  readonly labelKey: TranslationKey;
  readonly descriptionKey: TranslationKey;
}

/** EN: Presentation metadata for all demo scenarios. / RU: Презентационные метаданные всех демо-сценариев. */
export const SCENARIO_PRESENTATION: Record<DemoScenarioId, ScenarioPresentation> = {
  partial_matching: {
    labelKey: 'scenario.partial_matching.label',
    descriptionKey: 'scenario.partial_matching.description',
  },
  just_received: {
    labelKey: 'scenario.just_received.label',
    descriptionKey: 'scenario.just_received.description',
  },
  all_matched: {
    labelKey: 'scenario.all_matched.label',
    descriptionKey: 'scenario.all_matched.description',
  },
  confirmed_and_paid: {
    labelKey: 'scenario.confirmed_and_paid.label',
    descriptionKey: 'scenario.confirmed_and_paid.description',
  },
};

/** EN: Processing stages in display order. / RU: Этапы обработки в порядке отображения. */
export const PROCESSING_STEP_ORDER: readonly ProcessingStatus[] = [
  'received',
  'matching',
  'ready_for_approval',
  'confirmed',
];

/** EN: Step title keys by processing status. / RU: Ключи заголовков этапов по статусу обработки. */
export const PROCESSING_TITLE_KEYS: Record<ProcessingStatus, TranslationKey> = {
  received: 'processing.step.received.title',
  matching: 'processing.step.matching.title',
  ready_for_approval: 'processing.step.ready_for_approval.title',
  confirmed: 'processing.step.confirmed.title',
};

/** EN: Step description keys by processing status. / RU: Ключи описаний этапов по статусу обработки. */
export const PROCESSING_DESCRIPTION_KEYS: Record<ProcessingStatus, TranslationKey> = {
  received: 'processing.step.received.description',
  matching: 'processing.step.matching.description',
  ready_for_approval: 'processing.step.ready_for_approval.description',
  confirmed: 'processing.step.confirmed.description',
};

/** EN: Step state label keys. / RU: Ключи подписей состояний этапов. */
export const STEP_STATE_LABEL_KEYS: Record<StepState, TranslationKey> = {
  completed: 'processing.state.completed',
  current: 'processing.state.current',
  upcoming: 'processing.state.upcoming',
};

/** EN: Payment title keys by payment status. / RU: Ключи заголовков по статусу оплаты. */
export const PAYMENT_TITLE_KEYS: Record<PaymentStatus, TranslationKey> = {
  unpaid: 'payment.unpaid.title',
  invoice_issued: 'payment.invoice_issued.title',
  paid: 'payment.paid.title',
};

/** EN: Payment description keys by payment status. / RU: Ключи описаний по статусу оплаты. */
export const PAYMENT_DESCRIPTION_KEYS: Record<PaymentStatus, TranslationKey> = {
  unpaid: 'payment.unpaid.description',
  invoice_issued: 'payment.invoice_issued.description',
  paid: 'payment.paid.description',
};

/** EN: Item filter options in display order. / RU: Варианты фильтра позиций в порядке отображения. */
export const FILTER_OPTIONS: readonly ItemStatusFilter[] = ['all', 'matched', 'pending'];

/** EN: Item filter label keys. / RU: Ключи подписей фильтра позиций. */
export const FILTER_LABEL_KEYS: Record<ItemStatusFilter, TranslationKey> = {
  all: 'items.filter.all',
  matched: 'items.filter.matched',
  pending: 'items.filter.pending',
};

/**
 * EN: Builds timeline steps with completed/current/upcoming states.
 * RU: Формирует шаги временной шкалы с состояниями «пройдено/текущий/впереди».
 */
export function buildProcessingSteps(currentStatus: ProcessingStatus): ProcessingStepView[] {
  const currentIndex = PROCESSING_STEP_ORDER.indexOf(currentStatus);
  return PROCESSING_STEP_ORDER.map((status, index) => ({
    status,
    index,
    state: resolveStepState(index, currentIndex),
  }));
}

function resolveStepState(index: number, currentIndex: number): StepState {
  if (index < currentIndex) {
    return 'completed';
  }
  if (index === currentIndex) {
    return 'current';
  }
  return 'upcoming';
}

/**
 * EN: Invoice PDF is available once at least one item has been matched.
 * RU: PDF-счёт доступен, как только подобрана хотя бы одна позиция.
 */
export function canDownloadInvoice(order: OrderData): boolean {
  return order.processedCount > 0;
}

/**
 * EN: Approval can be confirmed for partial matching or ready-for-approval orders.
 * RU: Согласование доступно для частичного подбора или заявки, готовой к согласованию.
 */
export function canConfirmApproval(scenario: DemoScenarioId, order: OrderData): boolean {
  return scenario === 'partial_matching' || order.processingStatus === 'ready_for_approval';
}

/**
 * EN: Returns matching progress as an integer percentage.
 * RU: Возвращает прогресс подбора в виде целого процента.
 */
export function getProgressPercent(processedCount: number, totalCount: number): number {
  if (totalCount <= 0) {
    return 0;
  }
  const clamped = Math.min(Math.max(processedCount, 0), totalCount);
  return Math.round((clamped / totalCount) * 100);
}

/**
 * EN: Translated keys and params describing the next customer step.
 * RU: Ключи и параметры перевода, описывающие следующий шаг покупателя.
 */
export interface NextActionView {
  readonly titleKey: TranslationKey;
  readonly bodyKey: TranslationKey;
  readonly bodyParams: TranslationParams;
  readonly actionKey: TranslationKey;
  readonly requiresCustomerAction: boolean;
}

/**
 * EN: Builds the "what happens next" view model from order and metadata statuses.
 * RU: Формирует модель блока «что дальше» из статусов заявки и метаданных.
 */
export function buildNextActionView(order: OrderData, meta: OrderMeta): NextActionView {
  if (order.processingStatus === 'received') {
    return {
      titleKey: 'nextAction.received.title',
      bodyKey: 'nextAction.received.body',
      bodyParams: {},
      actionKey: 'nextAction.received.action',
      requiresCustomerAction: meta.requiresCustomerAction,
    };
  }
  if (order.processingStatus === 'matching') {
    const pending = order.totalCount - order.processedCount;
    return {
      titleKey: 'nextAction.matching.title',
      bodyKey: 'nextAction.matching.body',
      bodyParams: { matched: order.processedCount, total: order.totalCount, pending },
      actionKey: 'nextAction.matching.action',
      requiresCustomerAction: meta.requiresCustomerAction,
    };
  }
  if (order.processingStatus === 'ready_for_approval') {
    return {
      titleKey: 'nextAction.ready_for_approval.title',
      bodyKey: 'nextAction.ready_for_approval.body',
      bodyParams: {},
      actionKey: 'nextAction.ready_for_approval.action',
      requiresCustomerAction: meta.requiresCustomerAction,
    };
  }
  return buildConfirmedNextAction(order, meta);
}

function buildConfirmedNextAction(order: OrderData, meta: OrderMeta): NextActionView {
  if (order.paymentStatus === 'paid') {
    return {
      titleKey: 'nextAction.confirmedPaid.title',
      bodyKey: 'nextAction.confirmedPaid.body',
      bodyParams: {},
      actionKey: 'nextAction.confirmedPaid.action',
      requiresCustomerAction: meta.requiresCustomerAction,
    };
  }
  return {
    titleKey: 'nextAction.confirmedUnpaid.title',
    bodyKey: 'nextAction.confirmedUnpaid.body',
    bodyParams: {},
    actionKey: 'nextAction.confirmedUnpaid.action',
    requiresCustomerAction: meta.requiresCustomerAction,
  };
}
