/**
 * EN: Copies text via the async Clipboard API, returning false when unavailable or denied.
 * RU: Копирует текст через асинхронный Clipboard API, возвращая false при недоступности или отказе.
 */
export async function copyTextToClipboard(document: Document, text: string): Promise<boolean> {
  const clipboard = document.defaultView?.navigator.clipboard;
  if (clipboard === undefined) {
    return false;
  }
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    // EN: Clipboard permission can be denied by the browser; caller shows a failure toast. | RU: Браузер может запретить доступ к буферу; вызывающий код покажет уведомление об ошибке.
    return false;
  }
}
