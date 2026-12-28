/**
 * Accessibility preferences for the practice app ("Арнайы мүмкіндіктер" /
 * "Специальные возможности"). Each preference is a class on <html>, so every
 * screen and stylesheet can respond to it; the choice survives reloads.
 */
export type AccessibilityOption = 'largeText' | 'highContrast' | 'calmMotion';
export type AccessibilityState = Readonly<Record<AccessibilityOption, boolean>>;

export const accessibilityOptions: readonly AccessibilityOption[] = ['largeText', 'highContrast', 'calmMotion'];

export const accessibilityClasses: Readonly<Record<AccessibilityOption, string>> = {
  largeText: 'sv-large-text',
  highContrast: 'sv-high-contrast',
  calmMotion: 'sv-calm-motion',
};

const storageKey = 'practiceAccessibility';
const defaults: AccessibilityState = { largeText: false, highContrast: false, calmMotion: false };
const listeners = new Set<() => void>();
let state: AccessibilityState | null = null;

function read(): AccessibilityState {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<Record<AccessibilityOption, unknown>>;
    return {
      largeText: saved.largeText === true,
      highContrast: saved.highContrast === true,
      calmMotion: saved.calmMotion === true,
    };
  } catch {
    return defaults;
  }
}

function apply(next: AccessibilityState) {
  for (const option of accessibilityOptions) {
    document.documentElement.classList.toggle(accessibilityClasses[option], next[option]);
  }
}

export function getAccessibility(): AccessibilityState {
  state ??= read();
  return state;
}

export function subscribeToAccessibility(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function setAccessibility(option: AccessibilityOption, enabled: boolean) {
  const next = { ...getAccessibility(), [option]: enabled };
  state = next;
  try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* private mode: keep it for this visit */ }
  apply(next);
  listeners.forEach(listener => listener());
}

/** Restores saved preferences onto <html>. Call once before the first render. */
export function installAccessibility() {
  state = read();
  apply(state);
}

/** True when the child or teacher asked for a still screen, or the system did. */
export function prefersCalmMotion() {
  return getAccessibility().calmMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}
