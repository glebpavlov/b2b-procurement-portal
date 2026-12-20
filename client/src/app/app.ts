import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OrderCabinetComponent } from './features/order-cabinet/order-cabinet.component';

/**
 * EN: Root application shell rendering the order cabinet feature.
 * RU: Корневая оболочка приложения, отображающая модуль кабинета покупателя.
 */
@Component({
  selector: 'app-root',
  imports: [OrderCabinetComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
