/**
 * EN: Reads the value of an input or textarea from a DOM event without unsafe casts.
 * RU: Читает значение input или textarea из DOM-события без небезопасных приведений.
 */
export function readInputValue(event: Event): string {
  const target = event.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    return target.value;
  }
  return '';
}
