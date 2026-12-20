import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../../core/services/i18n.service';

/**
 * EN: Loading skeleton mirroring the status, summary and items sections.
 * RU: Скелетон загрузки, повторяющий структуру статусов, итога и позиций.
 */
@Component({
  selector: 'app-order-skeleton',
  imports: [],
  templateUrl: './order-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderSkeletonComponent {
  protected readonly i18n = inject(I18nService);
}
