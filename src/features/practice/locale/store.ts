import translations from './translations.json';
export type Locale = 'kk' | 'ru';
/** Each language is named in the language the interface currently uses. */
export function languageName(language: Locale, locale: Locale) {
  return (locale === 'ru' ? { kk: 'Казахский', ru: 'Русский' } : { kk: 'Қазақша', ru: 'Орысша' })[language];
}
const kk: Record<string, string> = {};
for (const [source, target] of Object.entries(translations)) if (!kk[target]) kk[target] = source;
export function getLocale(): Locale {
  try { return (localStorage.getItem('profileLang') || localStorage.getItem('locale')) === 'ru' ? 'ru' : 'kk'; } catch { return 'kk'; }
}
export function translate(value: string, locale = getLocale()) {
  const dict: Record<string, string> = locale === 'ru' ? translations : kk;
  const normalized = value.replace(/\s+/g, ' ').trim();
  if (dict[normalized]) return dict[normalized];
  const core = normalized.replace(/^(?:\s|\u200d|\ufe0f|\p{Extended_Pictographic})+|(?:\s|\u200d|\ufe0f|\p{Extended_Pictographic})+$/gu, '');
  return dict[core] ? normalized.replace(core, dict[core]) : value;
}
export function setLocale(locale: Locale) {
  try { localStorage.setItem('profileLang', locale); localStorage.setItem('locale', locale); } catch { /* Storage may be unavailable. */ }
  document.documentElement.lang = locale;
  document.title = locale === 'ru' ? '🎧 Волшебный мир звуков' : '🎧 Сиқырлы Дыбыстар Әлемі';
  window.dispatchEvent(new CustomEvent('profile-language-change', { detail: { lang: locale } }));
}
export function installLocale() {
  const app = window as Window & { getProfileLang?: () => Locale; getProfileSpeechLang?: () => string; setLangProfile?: typeof setLocale; applyProfileLanguage?: typeof setLocale; translateProfileText?: typeof translate };
  app.getProfileLang = getLocale; app.getProfileSpeechLang = () => getLocale() === 'ru' ? 'ru-RU' : 'kk-KZ';
  app.setLangProfile = setLocale; app.applyProfileLanguage = setLocale; app.translateProfileText = translate;
  setLocale(getLocale());
}
