import { useSyncExternalStore } from 'react';

/** Что посетитель выбрал в примерке: id фактур. Пустая строка — ещё не выбирал. */
export interface Outfit { wall: string; base: string }

/** Один выбор на две части страницы: примерку и калькулятор. */
const none: Outfit = { wall: '', base: '' };
let current = none;
const listeners = new Set<() => void>();

export function setOutfit(patch: Partial<Outfit>) {
  current = { ...current, ...patch };
  listeners.forEach((notify) => notify());
}

export function useOutfit(): Outfit {
  return useSyncExternalStore(
    (notify) => { listeners.add(notify); return () => listeners.delete(notify); },
    () => current,
    () => none,
  );
}
