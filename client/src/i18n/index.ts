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
  return useSyncExternalStore(subscribe, currentLanguage);
}
function applyLanguage(next: Language) {
  language = next;
  if (typeof document !== 'undefined') document.documentElement.lang = next;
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
  if (language === 'en') return key;
  const id = key.trim();
  const row = messages.get(id);
  return row ? key.replace(id, () => row[language as Exclude<Language, 'en'>]) : key;
}
