import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { ToastTone } from '../../../core/models/order-view.models';
import { I18nService } from '../../../core/services/i18n.service';
import { ToastService } from '../../../core/services/toast.service';

const TOAST_TONE_CLASSES: Record<ToastTone, string> = {
  success:
    'border-emerald-200 bg-white text-slate-900 dark:border-emerald-900 dark:bg-slate-900 dark:text-slate-100',
  error:
    'border-red-200 bg-white text-slate-900 dark:border-red-900 dark:bg-slate-900 dark:text-slate-100',
  info: 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100',
};

const TOAST_ACCENT_CLASSES: Record<ToastTone, string> = {
  success: 'border-l-emerald-500',
  error: 'border-l-red-500',
  info: 'border-l-slate-400',
};

/**
 * EN: Fixed toast stack rendering auto-dismissing notifications.
 * RU: Фиксированный стек всплывающих уведомлений с автоматическим скрытием.
 */
@Component({
  selector: 'app-toast-container',
  imports: [NgClass],
  templateUrl: './toast-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  protected readonly toastService = inject(ToastService);
  protected readonly i18n = inject(I18nService);

  protected toneClasses(tone: ToastTone): string {
    return `${TOAST_TONE_CLASSES[tone]} ${TOAST_ACCENT_CLASSES[tone]}`;
  }
}
