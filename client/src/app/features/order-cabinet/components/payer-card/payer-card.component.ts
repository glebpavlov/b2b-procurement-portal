import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import type { PayerInfo } from '../../../../core/models/order.models';
import { I18nService } from '../../../../core/services/i18n.service';

/**
 * EN: Payer details card with fictional training-data disclaimer.
 * RU: Карточка реквизитов плательщика с пометкой об учебных данных.
 */
@Component({
  selector: 'app-payer-card',
  imports: [],
  templateUrl: './payer-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayerCardComponent {
  protected readonly i18n = inject(I18nService);

  /** EN: Payer details from the API. / RU: Реквизиты плательщика из API. */
  readonly payer = input.required<PayerInfo>();
}
