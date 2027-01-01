import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const phoneScreen = window.matchMedia('(pointer: coarse)');
let touched = false; // for laptops and tablets that report a mouse but are being touched

const notify = () => listeners.forEach((l) => l());
phoneScreen.addEventListener('change', notify);
window.addEventListener(
  'pointerdown',
  (e) => {
    if ((e.pointerType === 'touch') === touched) return;
    touched = e.pointerType === 'touch';
    notify();
  },
  true
);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const isTouch = () => touched || phoneScreen.matches;

/** Whether the game is being played by touch instead of mouse and keyboard. */
export const useTouch = () => useSyncExternalStore(subscribe, isTouch);

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    () => window.matchMedia(query).matches
  );
}

/** Whether another site, such as itch.io, is showing the game inside its own page. */
export const IS_EMBEDDED = window.self !== window.top;

/** A phone held upright, where the game has too little room. */
export const UPRIGHT_PHONE = '(orientation: portrait) and (max-width: 600px) and (pointer: coarse)';
