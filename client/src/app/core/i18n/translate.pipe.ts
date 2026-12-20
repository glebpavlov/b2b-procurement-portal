import { Pipe, inject } from '@angular/core';
import type { PipeTransform } from '@angular/core';
import type { TranslationKey, TranslationParams } from '../i18n/i18n.types';
import { I18nService } from '../services/i18n.service';

/**
 * EN: Impure pipe translating keys via I18nService; impure purity keeps templates reactive to locale signals.
 * RU: Нечистый (impure) пайп для перевода ключей через I18nService; пересчитывается при смене сигнала локали.
 */
@Pipe({
  name: 'translate',
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: TranslationKey, params?: TranslationParams): string {
    return this.i18n.t(key, params);
  }
}
