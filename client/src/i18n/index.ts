import { useSyncExternalStore } from 'react';
import { messages } from './messages';

export const languages = { en: 'English', 'zh-CN': '简体中文', ko: '한국어', ja: '日本語' };
export type Language = keyof typeof languages;
export const preferenceKey = 'tilltally.language';

export function languageOf(value: string | null): Language {
  return value && Object.hasOwn(languages, value) ? (value as Language) : 'en';
}
function readLanguage() {
  try {
    return languageOf(localStorage.getItem(preferenceKey));
  } catch {
    return 'en' as const;
  }
}
let language = readLanguage();
export const currentLanguage = () => language;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function useLanguage() {
  return useSyncExternalStore(subscribe, currentLanguage, currentLanguage);
}
function applyLanguage(next: Language) {
  language = next;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
    document.title = t('TillTally - Retail Business Analytics');
  }
  listeners.forEach((listener) => listener());
}
export function chooseLanguage(value: string) {
  applyLanguage(languageOf(value));
  try {
    localStorage.setItem(preferenceKey, language);
  } catch {
    /* The in-memory selection still works in restricted browsers. */
  }
}

if (typeof window !== 'undefined') {
  applyLanguage(language);
  window.addEventListener('storage', (event) => {
    if (event.key === preferenceKey || event.key === null) applyLanguage(readLanguage());
  });
}

export function t(key: string) {
  const locale = language;
  if (locale === 'en') return key;
  const id = key.trim();
  const row = messages.get(id);
  return row ? key.replace(id, () => row[locale]) : key;
}

// Resolve the language at format time, including for module-level formatters.
export function dateFormatterForLanguage(
  english: string | undefined,
  options: Intl.DateTimeFormatOptions,
) {
  const cache = new Map<Language, Intl.DateTimeFormat>();
  return {
    format(value: Date | number) {
      let formatter = cache.get(language);
      if (!formatter) {
        formatter = new Intl.DateTimeFormat(language === 'en' ? english : language, options);
        cache.set(language, formatter);
      }
      return formatter.format(value);
    },
  };
}

// Preserve structured feedback across language changes without reparsing an upload.
export class LocalizedError extends Error {
  constructor(readonly render: () => string) {
    super(render());
  }
}
export function errorText(error: unknown, fallback: string) {
  if (error instanceof LocalizedError) return error.render();
  return error instanceof Error ? error.message : t(fallback);
}

// Substitute only named slots. Values are data, never message keys.
export function message(key: string, values: Record<string, string | number>) {
  return t(key).replace(/\{(\w+)\}/g, (slot, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : slot,
  );
}
