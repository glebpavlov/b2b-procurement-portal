import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { I18nService } from '../../../../core/services/i18n.service';
import { readInputValue } from '../../../../shared/utils/dom.util';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';

/**
 * EN: Modal for sending a question to the manager with inline validation.
 * RU: Модальное окно вопроса менеджеру с встроенной валидацией.
 */
@Component({
  selector: 'app-question-dialog',
  imports: [ModalDialogComponent],
  templateUrl: './question-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionDialogComponent {
  protected readonly i18n = inject(I18nService);

  /** EN: Emitted with the trimmed message when valid. / RU: Событие отправки с обрезанным сообщением при валидности. */
  readonly submitted = output<string>();
  /** EN: Emitted when the dialog is dismissed. / RU: Событие закрытия диалога. */
  readonly cancelled = output<void>();

  protected readonly message = signal('');
  protected readonly showError = signal(false);
  protected readonly isEmpty = computed(() => this.message().trim().length === 0);

  protected onMessageInput(event: Event): void {
    this.message.set(readInputValue(event));
    if (this.showError() && !this.isEmpty()) {
      this.showError.set(false);
    }
  }

  protected submit(): void {
    if (this.isEmpty()) {
      this.showError.set(true);
      return;
    }
    this.submitted.emit(this.message().trim());
  }

  protected cancel(): void {
    this.cancelled.emit();
  }
}
