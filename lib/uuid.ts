// src/lib/uuid.ts
export function generateId(): string {
  // Если мы в безопасном контексте (HTTPS или localhost) — используем нативный метод
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  
  // Фоллбэк для небезопасного контекста (HTTP по IP)
  // Генерируем UUID v4 с помощью Math.random
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}