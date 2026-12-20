import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { OrderData, OrderMeta } from '../../../../core/models/order.models';
import { I18nService } from '../../../../core/services/i18n.service';
import { buildNextActionView } from '../../../../shared/utils/status-presentation.util';

/**
 * EN: Callout explaining current state, required customer action and next step.
 * RU: Блок-подсказка о текущем состоянии, необходимом действии покупателя и следующем шаге.
 */
@Component({
  selector: 'app-next-action-card',
  imports: [NgClass],
  templateUrl: './next-action-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NextActionCardComponent {
  protected readonly i18n = inject(I18nService);

  /** EN: Current order data. / RU: Текущие данные заявки. */
  readonly order = input.required<OrderData>();
  /** EN: Server-computed order metadata. / RU: Вычисленные сервером метаданные заявки. */
  readonly meta = input.required<OrderMeta>();

  protected readonly view = computed(() => buildNextActionView(this.order(), this.meta()));
}
