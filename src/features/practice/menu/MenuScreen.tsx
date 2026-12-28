import { useLayoutEffect, useRef, useState } from 'react';
import type { CurriculumSnapshot, CurriculumStore } from '../curriculum/store';
import { modules, modulesFor, moduleTopics, searchItems, soundPair, vowels, type CatalogItem } from '../menus/catalog';
import { AlphabetPanel } from '../components/AlphabetPanel';
import type { AlphabetAudio } from '../runtime/reading';
import { Brand, LanguageToggle, SettingsMenu } from './MenuControls';
import { Mascot } from './Mascot';
import { menuText } from './menuText';
import './menu.css';

const classes = [[0, '0–1'], [2, '2'], [3, '3'], [4, '4']] as const;
const secondOf = (id: string) => id + '-variant-1';
const entry = (item: CatalogItem) => ({ 'data-catalog-key': item.id, [item.source ? 'data-activity' : 'data-lesson']: item.id });

function Letter({ children }: { children: string }) {
  return <b className={vowels.includes(children) ? 'menu-vowel' : 'menu-consonant'}>{children}</b>;
}

/** The whole menu: the class at the top, its modules at the side, every task of the open module in the middle. */
export function MenuScreen({ store, snapshot, active, alphabet }: {
  store: CurriculumStore; snapshot: CurriculumSnapshot; active: boolean; alphabet: AlphabetAudio;
}) {
  const { grade, module, items, lastItem } = snapshot.catalog, { locale } = snapshot;
  const text = menuText[locale], language = locale === 'ru' ? 1 : 0;
  const [query, setQuery] = useState(''), [letters, setLetters] = useState(false);
  const [popupHost, setPopupHost] = useState<HTMLElement | null>(null);
  // The tasks fade in only when another section opens: not on load, while searching or on the way back from a task.
  const section = `${grade}/${letters ? 'alphabet' : module}`, [settled, setSettled] = useState(section);
  const root = useRef<HTMLDivElement>(null), scroll = useRef(0), nav = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!active || !lastItem) return;
    // Coming back from a task keeps the learner's place in the list.
    window.scrollTo(0, scroll.current);
    root.current?.querySelector<HTMLElement>(`[data-catalog-key="${CSS.escape(lastItem)}"]`)?.focus({ preventScroll: true });
  // `lastItem` is set just before leaving; it must not move focus by itself.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useLayoutEffect(() => {
    // On phones the modules are one sliding row: keep the open one in sight, without moving the page.
    const row = nav.current, current = row?.querySelector<HTMLElement>('[aria-current]');
    if (!active || !row || !current) return;
    const box = row.getBoundingClientRect(), chip = current.getBoundingClientRect();
    row.scrollLeft += chip.left + chip.width / 2 - box.left - box.width / 2;
  }, [active, module, letters, grade, locale]);

  const reset = () => { setQuery(''); setLetters(false); window.scrollTo(0, 0); };
  const open = (item: CatalogItem) => { scroll.current = window.scrollY; store.openItem(item); };

  function tile(item: CatalogItem, siblings: CatalogItem[], showModule = false) {
    const pair = showModule ? null : soundPair(item.labels[0]);
    if (pair) return <button key={item.id} type="button" className="menu-pair" lang="kk" {...entry(item)} onClick={() => open(item)}>
      <span><Letter>{pair[0]}</Letter>–<Letter>{pair[1]}</Letter></span></button>;
    const second = showModule ? undefined : siblings.find(other => other.id === secondOf(item.id));
    return <div key={item.id} className="menu-card">
      <button type="button" className="menu-card-open" {...entry(item)} onClick={() => open(item)}>
        <span className="menu-icon" aria-hidden="true">{item.icon}</span>
        <span>{item.labels[language]}{showModule && <small>{modules[item.module].labels[language]}</small>}</span>
        {!second && <svg className="menu-card-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7" /></svg>}
      </button>
      {second && <button type="button" className="menu-card-second" aria-label={`${item.labels[language]}, ${text.second}`} {...entry(second)} onClick={() => open(second)}>2</button>}
    </div>;
  }

  function content() {
    if (query.trim()) {
      const found = searchItems(query, items);
      return <section><h2 role="status">{text.found}: {found.length}</h2>
        {found.length ? <div className="menu-cards">{found.map(item => tile(item, items, true))}</div> : <p>{text.nothing}</p>}</section>;
    }
    return moduleTopics(module, items).map(topic => {
      const shown = topic.items.filter(item => !topic.items.some(other => secondOf(other.id) === item.id));
      return <section key={topic.key} data-topic={topic.key || undefined}>
        {topic.key && <div className="menu-topic"><h2>{topic.labels[language]}</h2><span>{text.tasks(topic.items.length)}</span></div>}
        <div className={shown.every(item => soundPair(item.labels[0])) ? 'menu-pairs' : 'menu-cards'}>{shown.map(item => tile(item, topic.items))}</div>
      </section>;
    });
  }

  return <div className="menu" ref={root} lang={locale} data-react-owned="true" data-i18n-managed="true">
    <header className="menu-bar">
      <Brand locale={locale} />
      <div className="menu-classes" role="group" aria-labelledby="menuClassLabel">
        <span id="menuClassLabel">{text.grade}</span>
        <div className="menu-segments">{classes.map(([value, label]) => {
          const current = value === (grade < 2 ? 0 : grade);
          return <button key={value} type="button" data-grade={value} aria-pressed={current} onClick={() => { if (!current) { store.selectGrade(value); reset(); } }}>{label}</button>;
        })}</div>
      </div>
      <LanguageToggle locale={locale} active={active} />
      <SettingsMenu locale={locale} active={active} buttonId="menuSettingsButton" />
    </header>
    <div className="menu-layout">
      <nav className="menu-modules" aria-label={text.modules} ref={nav}>
        <p className="menu-modules-title" aria-hidden="true">{text.modules}</p>
        {modulesFor(items).map(key => <button key={key} type="button" data-curriculum-module={key} aria-current={!letters && key === module ? 'page' : undefined}
          onClick={() => { store.selectModule(key); reset(); }}>
          <span className="menu-icon" aria-hidden="true">{modules[key].icon}</span><span>{modules[key].labels[language]}</span>
          <small aria-hidden="true">{items.filter(item => item.module === key).length}</small>
        </button>)}
        <button type="button" data-menu-alphabet="" aria-current={letters ? 'page' : undefined} onClick={() => { reset(); setLetters(true); }}>
          <span className="menu-icon" aria-hidden="true">🔤</span><span>{text.alphabet}</span>
        </button>
      </nav>
      <main className="menu-main" ref={setPopupHost}>
        <div className="menu-heading">
          <Mascot />
          <div className="menu-heading-text">
            <h1>{letters ? text.alphabet : modules[module].labels[language]}</h1>
            {!letters && <span className="menu-heading-count">{text.tasks(items.filter(item => item.module === module).length)}</span>}
            <p>{text.about[letters ? 'alphabet' : module]}</p>
          </div>
          <div className="menu-search-box">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <input type="search" className="menu-search" value={query} placeholder={text.search} aria-label={text.search}
              onChange={event => { setLetters(false); setQuery(event.target.value); }} />
          </div>
        </div>
        <div id="curriculum-lessons" key={section} className={settled === section ? undefined : 'menu-enter'}
          onAnimationEnd={event => { if (event.target === event.currentTarget) setSettled(section); }}>
          {letters && active ? <AlphabetPanel key={locale} locale={locale} audio={alphabet} wrapper={popupHost} /> : content()}
        </div>
      </main>
    </div>
  </div>;
}
