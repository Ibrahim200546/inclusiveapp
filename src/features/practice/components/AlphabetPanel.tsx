import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { alphabet, mouthImage, type AlphabetEntry } from '../reading/alphabet';
import type { Locale } from '../learning/content';
import type { AlphabetAudio } from '../runtime/reading';

function trapTab(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') return;
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
  const first = buttons[0], last = buttons[buttons.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
}

function WordPopup({ entry, locale, play, move, close, floating }: { entry: AlphabetEntry; locale: Locale; play(word: string): void; move(direction: number): void; close(): void; floating: boolean }) {
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector('button')?.focus();
    return () => { if (previous?.isConnected) previous.focus(); };
  }, []);
  return <div id="alippeWordDisplay" className={floating ? 'alippe-popup-floating' : undefined} ref={dialog} role="dialog" aria-modal="true" aria-labelledby="alippeWordLetter"
    data-react-owned="true" data-i18n-managed="true" data-reading-audio="true"
    onClick={event => { if (event.target === event.currentTarget) close(); }}
    onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } else trapTab(event); }}>
    <img className="alippe-mouth" src={mouthImage(entry.letter)} alt={locale === 'ru' ? 'Положение рта' : 'Ауыз қалпы'} />
    <div className="alippe-popup-icon" aria-hidden="true">{entry.icon}</div>
    <h1 id="alippeWordLetter">{entry.letter}</h1>
    <div className="alippe-popup-words">{entry.words.map(word => <button type="button" key={word} className="alippe-popup-word" onClick={() => play(word)}>
      <span>{word}</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5 6.5 9H3v6h3.5l4.5 4z" /><path d="M15 9a4.2 4.2 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12" /></svg>
    </button>)}</div>
    <div className="alippe-popup-actions">
      <button type="button" className="btn btn-secondary" data-letter-move="back" aria-label={locale === 'ru' ? 'Предыдущая буква' : 'Алдыңғы әріп'} onClick={() => move(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m15 5-7 7 7 7" /></svg></button>
      <button type="button" className="btn btn-secondary" data-letter-move="next" aria-label={locale === 'ru' ? 'Следующая буква' : 'Келесі әріп'} onClick={() => move(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7" /></svg></button>
      <button type="button" className="btn btn-secondary alippe-popup-close" onClick={close}>{locale === 'ru' ? 'Закрыть' : 'Жабу'}</button>
    </div>
  </div>;
}

export function AlphabetPanel({ locale, audio, wrapper }: { locale: Locale; audio: AlphabetAudio; wrapper: HTMLElement | null }) {
  const entries = alphabet[locale];
  const [index, setIndex] = useState(0), [popup, setPopup] = useState(false), [failed, setFailed] = useState(false);
  const entry = entries[index] || entries[0];
  const sequence = useRef(0);
  const title = locale === 'ru' ? 'Азбука' : 'Әліппе';
  const closePopup = () => { sequence.current++; audio.stop(); setPopup(false); setFailed(false); };
  function play(letter: string, word?: string) {
    const token = ++sequence.current; setFailed(false);
    void (word ? audio.word(letter, word) : audio.letter(letter)).then(result => {
      if (token === sequence.current) setFailed(result === 'error');
    }).catch(() => { if (token === sequence.current) setFailed(true); });
  }
  useEffect(() => () => { sequence.current++; audio.stop(); }, [audio]);
  /** In the letter's window a Russian letter is heard in its word, as when it is opened from the grid. */
  function open(position: number) { setIndex(position); play(entries[position].letter, locale === 'ru' ? entries[position].word : undefined); }
  const neighbour = (direction: number) => (index + direction + entries.length) % entries.length;
  function move(direction: number) { const next = neighbour(direction); setIndex(next); play(entries[next].letter); }
  return <aside className="alippe-panel" aria-label={title}
    data-react-owned="true" data-i18n-managed="true" data-reading-audio="true">
    <div className="alippe-grid">{entries.map((item, position) => <button type="button" key={item.letter}
      className={`alippe-item${popup && position === index ? ' expanded' : ''}`} aria-label={`${item.letter} — ${item.word}`}
      onClick={() => { setPopup(true); open(position); }}>
      <span className="alippe-item-icon" aria-hidden="true">{item.icon}</span><span className="alippe-item-letter">{item.letter}</span><span className="alippe-word">{item.word}</span>
    </button>)}</div>
    {failed && <p role="status" className="alippe-audio-error">{locale === 'ru' ? 'Звук не загрузился. Попробуйте ещё раз.' : 'Дыбыс жүктелмеді. Қайталап көріңіз.'}</p>}
    {popup && wrapper && createPortal(<WordPopup entry={entry} locale={locale} close={closePopup} move={direction => open(neighbour(direction))} play={word => play(entry.letter, word)}
      floating={!wrapper.querySelector('.radial-menu-container')} />, wrapper)}
  </aside>;
}
