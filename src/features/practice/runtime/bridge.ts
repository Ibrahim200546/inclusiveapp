import { getLocale, setLocale } from '../locale/store';

/** Compatibility APIs for navigation shortcuts and embedded host integrations. */
type PracticeWindow = Window & {
  setLangProfile?: (locale: 'kk' | 'ru') => void;
  getProfileLang?: () => string;
  playClick?: () => void;
};

export function setPracticeLocale(locale: 'kk' | 'ru') {
  setLocale(locale);
}

export function getPracticeLocale(): "kk" | "ru" {
  return getLocale();
}

export function subscribeToPracticeLocale(onChange: () => void) {
  window.addEventListener("profile-language-change", onChange);
  return () => window.removeEventListener("profile-language-change", onChange);
}

// Public integration APIs delegate to the React application services.
export function playPracticeClick() { (window as PracticeWindow).playClick?.(); }
