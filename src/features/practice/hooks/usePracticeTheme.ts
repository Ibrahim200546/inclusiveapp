import { useLayoutEffect, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const getTheme = () => localStorage.getItem('theme') === 'dark';
function subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
function changeTheme(dark: boolean) {
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  listeners.forEach(listener => listener());
}

export function usePracticeTheme() {
  const dark = useSyncExternalStore(subscribe, getTheme);

  useLayoutEffect(() => {
    document.body.classList.toggle('theme-dark', dark);
    // index.html paints the first frame from this class, before React runs.
    document.documentElement.classList.toggle('sv-dark', dark);
  }, [dark]);

  return { dark, changeTheme };
}
