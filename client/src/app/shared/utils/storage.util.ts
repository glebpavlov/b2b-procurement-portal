/**
 * EN: Safely reads a value from localStorage; returns null when storage is unavailable.
 * RU: Безопасно читает значение из localStorage; возвращает null, если хранилище недоступно.
 */
export function readLocalStorage(document: Document, key: string): string | null {
  try {
    const storage = document.defaultView?.localStorage;
    return storage ? storage.getItem(key) : null;
  } catch {
    // EN: Storage can be blocked by privacy settings; callers fall back to defaults. | RU: Хранилище может быть заблокировано настройками; вызывающий код использует значения по умолчанию.
    return null;
  }
}

/**
 * EN: Safely writes a value to localStorage; silently ignores unavailable storage.
 * RU: Безопасно записывает значение в localStorage; игнорирует недоступное хранилище.
 */
export function writeLocalStorage(document: Document, key: string, value: string): void {
  try {
    document.defaultView?.localStorage.setItem(key, value);
  } catch {
    // EN: Ignore quota or privacy-mode errors in prototype storage helpers. | RU: Игнорируем ошибки квоты или приватного режима в помощниках хранилища.
  }
}
