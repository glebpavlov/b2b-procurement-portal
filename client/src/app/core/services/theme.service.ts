import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { readLocalStorage, writeLocalStorage } from '../../shared/utils/storage.util';

const THEME_STORAGE_KEY = 'order-cabinet.theme';

/**
 * EN: Supported color themes.
 * RU: Поддерживаемые цветовые темы.
 */
export type Theme = 'light' | 'dark';

/**
 * EN: Signal-based theme service toggling the Tailwind .dark class on <html>.
 * RU: Сервис темы на Signals, переключающий класс .dark Tailwind на <html>.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly currentTheme = signal<Theme>(this.resolveInitialTheme());

  /** EN: Active theme signal. / RU: Сигнал активной темы. */
  readonly theme = this.currentTheme.asReadonly();
  /** EN: True when dark theme is active. / RU: Истина, когда активна тёмная тема. */
  readonly isDark = computed(() => this.currentTheme() === 'dark');

  constructor() {
    this.applyTheme(this.currentTheme());
  }

  /**
   * EN: Toggles between light and dark themes.
   * RU: Переключает светлую и тёмную темы.
   */
  toggleTheme(): void {
    this.setTheme(this.currentTheme() === 'dark' ? 'light' : 'dark');
  }

  /**
   * EN: Applies and persists the selected theme.
   * RU: Применяет и сохраняет выбранную тему.
   */
  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
    // EN: Persist theme choice so it survives page reloads. | RU: Сохраняем выбор темы, чтобы он пережил перезагрузку страницы.
    writeLocalStorage(this.document, THEME_STORAGE_KEY, theme);
    this.applyTheme(theme);
  }

  private resolveInitialTheme(): Theme {
    const stored = readLocalStorage(this.document, THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    // EN: Fall back to the OS color scheme when the user has not chosen a theme yet. | RU: Используем системную цветовую схему, если пользователь ещё не выбрал тему.
    return this.prefersDarkScheme() ? 'dark' : 'light';
  }

  private prefersDarkScheme(): boolean {
    const view = this.document.defaultView;
    if (view === null || typeof view.matchMedia !== 'function') {
      return false;
    }
    return view.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private applyTheme(theme: Theme): void {
    // EN: Tailwind dark variants are driven by the .dark class on <html>. | RU: Тёмные варианты Tailwind управляются классом .dark на <html>.
    this.document.documentElement.classList.toggle('dark', theme === 'dark');
    this.document.documentElement.style.colorScheme = theme;
  }
}
