import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import type { TranslationKey } from '../../../../core/i18n/i18n.types';
import { DEMO_SCENARIO_IDS } from '../../../../core/models/order.models';
import type { DemoScenarioId } from '../../../../core/models/order.models';
import { I18nService } from '../../../../core/services/i18n.service';
import { SCENARIO_PRESENTATION } from '../../../../shared/utils/status-presentation.util';

/**
 * EN: Demo scenario switcher backed by GET /api/order?scenario=...
 * RU: Переключатель демо-сценариев, привязанный к GET /api/order?scenario=...
 */
@Component({
  selector: 'app-scenario-switcher',
  imports: [NgClass],
  templateUrl: './scenario-switcher.component.html',
  styleUrl: './scenario-switcher.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScenarioSwitcherComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly scenarios = DEMO_SCENARIO_IDS;

  /** EN: Currently active scenario id. / RU: Идентификатор активного сценария. */
  readonly activeScenario = input.required<DemoScenarioId>();
  /** EN: Disables switching while a request is loading. / RU: Блокирует переключение во время загрузки. */
  readonly disabled = input(false);
  /** EN: Emitted when another scenario is selected. / RU: Событие выбора другого сценария. */
  readonly scenarioSelected = output<DemoScenarioId>();

  protected labelKey(scenario: DemoScenarioId): TranslationKey {
    return SCENARIO_PRESENTATION[scenario].labelKey;
  }

  protected descriptionKey(scenario: DemoScenarioId): TranslationKey {
    return SCENARIO_PRESENTATION[scenario].descriptionKey;
  }

  protected selectScenario(scenario: DemoScenarioId): void {
    if (this.disabled() || scenario === this.activeScenario()) {
      return;
    }
    this.scenarioSelected.emit(scenario);
  }

  protected buttonClasses(scenario: DemoScenarioId): string {
    // EN: Shared layout utilities stay in Tailwind; colors and hover transitions live in the component CSS. | RU: Общие layout-утилиты остаются в Tailwind; цвета и hover-переходы вынесены в CSS компонента.
    const base =
      'scenario-button flex h-full w-full flex-col items-start gap-1 rounded-lg border px-3 py-2.5 text-left disabled:cursor-not-allowed disabled:opacity-60';
    if (scenario === this.activeScenario()) {
      return `${base} scenario-button--active border-slate-900 bg-slate-900 text-white shadow-sm dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900`;
    }
    return `${base} scenario-button--inactive border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100`;
  }

  protected activeDescriptionClasses(scenario: DemoScenarioId): string {
    if (scenario === this.activeScenario()) {
      return 'text-slate-300 dark:text-slate-600';
    }
    return 'text-slate-500 dark:text-slate-400';
  }
}
