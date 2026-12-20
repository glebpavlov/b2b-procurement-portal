import { Injectable, signal } from '@angular/core';
import type { ToastMessage, ToastTone } from '../models/order-view.models';

const DEFAULT_TOAST_DURATION_MS = 4000;

/**
 * EN: Signal-based toast service with auto-dismissing notifications.
 * RU: Сервис всплывающих уведомлений на Signals с автоматическим скрытием.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly items = signal<ToastMessage[]>([]);
  private nextId = 1;

  /** EN: Active toast notifications. / RU: Активные всплывающие уведомления. */
  readonly toasts = this.items.asReadonly();

  /**
   * EN: Shows a toast and schedules its automatic dismissal.
   * RU: Показывает уведомление и планирует его автоматическое скрытие.
   */
  show(tone: ToastTone, message: string, durationMs = DEFAULT_TOAST_DURATION_MS): void {
    const toast: ToastMessage = { id: this.nextId, tone, message };
    this.nextId += 1;
    this.items.update((list) => [...list, toast]);
    // EN: Auto-dismiss timer removes the toast; manual dismissal before the timer is a no-op later. | RU: Таймер автоматически удаляет уведомление; ручное закрытие раньше таймера безопасно.
    setTimeout(() => this.dismiss(toast.id), durationMs);
  }

  /**
   * EN: Removes a toast by id.
   * RU: Удаляет уведомление по идентификатору.
   */
  dismiss(id: number): void {
    this.items.update((list) => list.filter((toast) => toast.id !== id));
  }
}
