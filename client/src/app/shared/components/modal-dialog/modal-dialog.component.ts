import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * EN: Modal shell with backdrop, Escape handling, scrollable panel and projected content.
 * RU: Оболочка модального окна с фоном, обработкой Escape, прокручиваемой панелью и проецируемым содержимым.
 */
@Component({
  selector: 'app-modal-dialog',
  imports: [],
  templateUrl: './modal-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'requestClose()',
  },
})
export class ModalDialogComponent {
  /** EN: Dialog heading. / RU: Заголовок диалога. */
  readonly title = input.required<string>();
  /** EN: Accessibility label for close controls. / RU: Доступная подпись для кнопок закрытия. */
  readonly closeLabel = input.required<string>();
  /** EN: Emitted when the user closes the dialog. / RU: Событие при закрытии диалога пользователем. */
  readonly closed = output<void>();

  protected requestClose(): void {
    this.closed.emit();
  }
}
