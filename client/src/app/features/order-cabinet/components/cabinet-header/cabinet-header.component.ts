import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import type { Locale } from '../../../../core/i18n/i18n.types';
import { I18nService } from '../../../../core/services/i18n.service';
import { ThemeService } from '../../../../core/services/theme.service';

/**
 * EN: Top header bar with branding, order number copy, language/theme toggles, reset and training banner.
 * RU: Верхняя панель с брендом, копированием номера, переключателями языка/темы, сбросом и учебным баннером.
 */
@Component({
  selector: 'app-cabinet-header',
  imports: [NgClass],
  templateUrl: './cabinet-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CabinetHeaderComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly themeService = inject(ThemeService);

  /** EN: Order number to display and copy; null while loading. / RU: Номер заявки для показа и копирования; null во время загрузки. */
  readonly orderNumber = input<string | null>(null);
  /** EN: Emitted when the user requests copying the order number. / RU: Событие запроса копирования номера заявки. */
  readonly copyOrderNumber = output<void>();
  /** EN: Emitted when the user resets the demo. / RU: Событие сброса демо пользователем. */
  readonly resetDemo = output<void>();

  protected setLocale(locale: Locale): void {
    this.i18n.setLocale(locale);
  }

  protected toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  protected requestCopy(): void {
    this.copyOrderNumber.emit();
  }

  protected requestReset(): void {
    this.resetDemo.emit();
  }

  protected languageButtonClasses(locale: Locale): string {
    if (this.i18n.locale() === locale) {
      return 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900';
    }
    return 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';
  }
}
