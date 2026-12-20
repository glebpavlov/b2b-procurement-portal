import type { ComponentFixture } from '@angular/core/testing';

/**
 * EN: Returns the fixture root as a strongly typed HTMLElement.
 * RU: Возвращает корневой элемент фикстуры как строго типизированный HTMLElement.
 */
export function getNativeElement<T>(fixture: ComponentFixture<T>): HTMLElement {
  const element: unknown = fixture.nativeElement;
  if (!(element instanceof HTMLElement)) {
    throw new Error('Expected fixture.nativeElement to be an HTMLElement');
  }
  return element;
}

/**
 * EN: Finds an element by data-testid inside the fixture root.
 * RU: Находит элемент по data-testid внутри корня фикстуры.
 */
export function queryByTestId<T>(
  fixture: ComponentFixture<T>,
  testId: string,
): HTMLElement | null {
  return getNativeElement(fixture).querySelector<HTMLElement>(`[data-testid="${testId}"]`);
}

/**
 * EN: Finds an element by data-testid and fails fast when it is missing.
 * RU: Находит элемент по data-testid и сразу падает с ошибкой, если его нет.
 */
export function requireByTestId<T>(
  fixture: ComponentFixture<T>,
  testId: string,
): HTMLElement {
  const element = queryByTestId(fixture, testId);
  if (element === null) {
    throw new Error(`Expected element with data-testid="${testId}"`);
  }
  return element;
}

/**
 * EN: Normalizes text content including non-breaking spaces and template whitespace.
 * RU: Нормализует текстовое содержимое, включая неразрывные пробелы и шаблонные отступы.
 */
export function normalizedText(element: Element | null): string {
  if (element === null) {
    return '';
  }
  return (element.textContent ?? '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * EN: Dispatches an input event with a new value on an input or textarea test id.
 * RU: Отправляет событие input с новым значением для input или textarea по data-testid.
 */
export function setInputValue<T>(
  fixture: ComponentFixture<T>,
  testId: string,
  value: string,
): void {
  const element = requireByTestId(fixture, testId);
  if (!(element instanceof HTMLInputElement) && !(element instanceof HTMLTextAreaElement)) {
    throw new Error(`Element "${testId}" is not an input or textarea`);
  }
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * EN: Waits for async work and triggers a change detection pass.
 * RU: Ожидает завершения асинхронных операций и запускает проверку изменений.
 */
export async function settle<T>(fixture: ComponentFixture<T>): Promise<void> {
  await fixture.whenStable();
  fixture.detectChanges();
}
