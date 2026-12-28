import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { ThemeSwitch } from '../components/ThemeSwitch';
import { usePracticeTheme } from '../hooks/usePracticeTheme';
import { setPracticeLocale } from '../runtime/bridge';
import { languageName } from '../locale/store';
import { accessibilityOptions, getAccessibility, setAccessibility, subscribeToAccessibility } from '../settings/accessibility';
import { menuText, type MenuLocale } from './menuText';

function BrandMark() {
  return (
    <span className="menu-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M11 5 6.5 9H3v6h3.5l4.5 4z" />
        <path d="M15 9a4.2 4.2 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12" />
      </svg>
    </span>
  );
}

/** «Баптаулар»: theme and accessibility. Lives in the menu bar. */
export function SettingsMenu({ locale, active, buttonId }: { locale: MenuLocale; active: boolean; buttonId: string }) {
  const text = menuText[locale];
  const [open, setOpen] = useState(false);
  const { dark, changeTheme } = usePracticeTheme();
  const access = useSyncExternalStore(subscribeToAccessibility, getAccessibility);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const titleId = useId();

  useEffect(() => { if (!active) setOpen(false); }, [active]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('input, button')?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div className="menu-settings" ref={rootRef}>
      <button ref={buttonRef} type="button" id={buttonId} className="menu-settings-button"
        aria-expanded={open} aria-controls={panelId} aria-label={text.settings}
        onClick={() => setOpen(value => !value)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M4 7h9m4 0h3M4 17h3m4 0h9" />
          <circle cx="15" cy="7" r="2.3" />
          <circle cx="9" cy="17" r="2.3" />
        </svg>
        <span className="menu-settings-label" aria-hidden="true">{text.settings}</span>
      </button>
      {open && (
        <div ref={panelRef} id={panelId} className="menu-settings-panel" role="dialog" aria-labelledby={titleId}>
          <h2 id={titleId} className="menu-settings-title">{text.settings}</h2>
          <div className="menu-settings-group">
            <h3>{text.theme}</h3>
            <div className="menu-setting-row">
              <span className="menu-setting-text"><b>{text.darkTheme}</b></span>
              <ThemeSwitch id="theme_toggle_input" dark={dark} onChange={changeTheme} locale={locale} />
            </div>
          </div>
          <div className="menu-settings-group">
            <h3>{text.accessibility}</h3>
            {accessibilityOptions.map(option => (
              <button key={option} type="button" role="switch" aria-checked={access[option]}
                className="menu-setting-row menu-setting-switch" data-accessibility={option}
                onClick={() => setAccessibility(option, !access[option])}>
                <span className="menu-setting-text">
                  <b>{text.options[option].label}</b>
                  <small>{text.options[option].hint}</small>
                </span>
                <span className="menu-switch-track" aria-hidden="true"><span /></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** ҚАЗ / РУС. The `top-lang-btn-*` ids belong to whichever bar is on screen. */
export function LanguageToggle({ locale, active }: { locale: MenuLocale; active: boolean }) {
  const text = menuText[locale];
  return (
    <div className="menu-lang" role="group" aria-label={text.language}>
      {(['kk', 'ru'] as const).map(lang => (
        // The ids move to TopControls on the other screens; never both at once.
        <button key={lang} type="button" id={active ? `top-lang-btn-${lang}` : undefined} data-lang={lang}
          lang={lang} title={languageName(lang, locale)} aria-pressed={locale === lang} onClick={() => setPracticeLocale(lang)}>
          {lang === 'kk' ? 'ҚАЗ' : 'РУС'}
        </button>
      ))}
    </div>
  );
}

export function Brand({ locale }: { locale: MenuLocale }) {
  return (
    <div className="menu-brand">
      <BrandMark />
      <span>{menuText[locale].title}</span>
    </div>
  );
}
