import { afterEach, expect, it, vi } from 'vitest';
import { getAccessibility, installAccessibility, prefersCalmMotion, setAccessibility, subscribeToAccessibility } from './accessibility';

afterEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  installAccessibility();
});

it('restores saved preferences onto <html> and ignores broken storage', () => {
  localStorage.setItem('practiceAccessibility', JSON.stringify({ largeText: true, highContrast: 'yes', calmMotion: false }));
  installAccessibility();
  expect(getAccessibility()).toEqual({ largeText: true, highContrast: false, calmMotion: false });
  expect(document.documentElement).toHaveClass('sv-large-text');
  expect(document.documentElement).not.toHaveClass('sv-high-contrast');

  localStorage.setItem('practiceAccessibility', '{not json');
  installAccessibility();
  expect(getAccessibility()).toEqual({ largeText: false, highContrast: false, calmMotion: false });
  expect(document.documentElement).not.toHaveClass('sv-large-text');
});

it('notifies subscribers, persists changes and reports calm motion', () => {
  const listener = vi.fn();
  const release = subscribeToAccessibility(listener);
  expect(prefersCalmMotion()).toBe(false);
  setAccessibility('calmMotion', true);
  expect(listener).toHaveBeenCalledOnce();
  expect(prefersCalmMotion()).toBe(true);
  expect(document.documentElement).toHaveClass('sv-calm-motion');
  expect(JSON.parse(localStorage.getItem('practiceAccessibility')!)).toMatchObject({ calmMotion: true });
  release();
  setAccessibility('calmMotion', false);
  expect(listener).toHaveBeenCalledOnce();
  expect(document.documentElement).not.toHaveClass('sv-calm-motion');
});
