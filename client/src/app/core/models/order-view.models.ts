import type { ItemStatus, ProcessingStatus } from './order.models';

/**
 * EN: Lifecycle state of the order loading process.
 * RU: Состояние жизненного цикла загрузки заявки.
 */
export type LoadState = 'loading' | 'ready' | 'error';

/**
 * EN: Item status filter option including the "all" pseudo-status.
 * RU: Вариант фильтра по статусу позиции, включая псевдостатус «все».
 */
export type ItemStatusFilter = 'all' | ItemStatus;

/**
 * EN: Visual state of a processing timeline step.
 * RU: Визуальное состояние шага временной шкалы обработки.
 */
export type StepState = 'completed' | 'current' | 'upcoming';

/**
 * EN: View model of one processing timeline step.
 * RU: View-model одного шага временной шкалы обработки.
 */
export interface ProcessingStepView {
  readonly status: ProcessingStatus;
  readonly index: number;
  readonly state: StepState;
}

/**
 * EN: Item counts by matching status.
 * RU: Количество позиций по статусу подбора.
 */
export interface OrderItemCounts {
  readonly all: number;
  readonly matched: number;
  readonly pending: number;
}

/**
 * EN: Current search and status filter state for the items list.
 * RU: Текущее состояние поиска и фильтра по статусу для списка позиций.
 */
export interface ItemFilterState {
  readonly query: string;
  readonly status: ItemStatusFilter;
}

/**
 * EN: Identifier of the currently open modal dialog.
 * RU: Идентификатор открытого в данный момент модального окна.
 */
export type ActiveDialog = 'none' | 'confirm' | 'question';

/**
 * EN: Visual tone of a toast notification.
 * RU: Визуальный тон всплывающего уведомления.
 */
export type ToastTone = 'success' | 'error' | 'info';

/**
 * EN: Single toast notification item.
 * RU: Элемент всплывающего уведомления.
 */
export interface ToastMessage {
  readonly id: number;
  readonly tone: ToastTone;
  readonly message: string;
}
