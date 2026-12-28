import { ThemeSwitch } from './ThemeSwitch';
import { setPracticeLocale } from '../runtime/bridge';
import { languageName } from '../locale/store';
import { usePracticeTheme } from '../hooks/usePracticeTheme';

export function TopControls({ locale }: { locale: 'kk' | 'ru' }) {
  const { dark, changeTheme } = usePracticeTheme();
  return (
    <div className="top-right-controls" data-react-owned="true" data-i18n-managed="true">
      <div className="top-control-row">
        <ThemeSwitch id="theme_toggle_input" dark={dark} onChange={changeTheme} locale={locale} />
        <div className="profile-lang-switch top-lang-switch" role="group" aria-label={locale === 'ru' ? 'Язык' : 'Тіл'}>
          {(['kk', 'ru'] as const).map(lang => (
            <button key={lang} type="button" id={`top-lang-btn-${lang}`} data-lang={lang}
              className={`profile-lang-btn top-lang-btn${locale === lang ? ' active' : ''}`}
              title={languageName(lang, locale)}
              aria-pressed={locale === lang} onClick={() => setPracticeLocale(lang)}>
              {lang === 'kk' ? 'ҚАЗ' : 'РУС'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
