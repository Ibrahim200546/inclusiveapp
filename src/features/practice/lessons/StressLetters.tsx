import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ExerciseFoot } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import type { Locale } from '../learning/content';
import { LessonScreen } from './LessonScreen';
import { localized } from './localized';
import { stressTopics, type StressWord } from './stressWords';

const all = stressTopics.flatMap(topic => topic.words);
/** A page holds at most eight cards, so every page fits the screen. */
const pageSize = 8;
const pages = stressTopics.flatMap((topic, index) => Array.from({ length: Math.ceil(topic.words.length / pageSize) }, (_, part) =>
  ({ topic: index, words: topic.words.slice(part * pageSize, (part + 1) * pageSize) })));
const spelling = (word: StressWord) => word.before + word.stressed + word.after;
function Word({ word }: { word: StressWord }) {
  // The length lets CSS fit the longest word into its card without measuring.
  return <span className="stress-word" lang="kk" style={{ '--letters': spelling(word).length } as CSSProperties}>
    {word.before}<span className="stress-letter">{word.stressed}</span>{word.after}</span>;
}

/** «Екпінді әріп»: picture cards that show where the stress falls, and a self-check without hints. */
export function StressLetters({ locale }: { locale: Locale }) {
  const [hidden, setHidden] = useState(false), [current, setCurrent] = useState<number | null>(null), [page, setPage] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null), text = localized(locale), open = current !== null;
  useLayoutEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) element.showModal?.();
    if (!open && element.open) element.close();
  }, [open]);
  const move = (step: number) => setCurrent(value => value === null ? value : (value + step + all.length) % all.length);
  const word = open ? all[current] : null, { topic, words } = pages[page], last = page === pages.length - 1;
  return <LessonScreen title={text('Екпінді әріпті біл!', 'Узнай ударную букву!')} locale={locale} back="sentenceModuleScreen" className="stress-letters"
    note={text('Екпін', 'Ударение')} numbered={false} index={page} total={pages.length} fitKey={`${page}${hidden}`}
    sub={hidden ? text('Екпінді әріпті ойша тап, содан кейін сөзді басып тексер.', 'Найди ударную букву сам, затем нажми на слово и проверь.')
      : text('Түсті әріп — екпінді әріп. Екпін көбіне соңғы буынға түседі.', 'Цветная буква — ударная. Ударение чаще всего падает на последний слог.')}
    lead={<div className="learning-stages" role="group" aria-label={text('Тақырыптар', 'Темы')}>{stressTopics.map((item, index) => <button key={item.icon} type="button" aria-pressed={topic === index}
      onClick={() => setPage(pages.findIndex(value => value.topic === index))}>{item.labels[locale === 'ru' ? 1 : 0]}</button>)}</div>}
    foot={<ExerciseFoot locale={locale} tip={text('Карточканы басса, сөз үлкейеді.', 'Нажми на карточку, и слово станет большим.')}>
      <button type="button" className="btn btn-secondary stress-toggle" aria-pressed={hidden} onClick={() => setHidden(!hidden)}>{hidden ? text('Әріптерді көрсету', 'Показать буквы') : text('Әріптерді жасыру', 'Скрыть буквы')}</button>
      <button type="button" className="btn exercise-next" onClick={() => setPage(last ? 0 : page + 1)}>{last ? text('Басынан', 'Сначала') : text('Келесі', 'Дальше')}</button></ExerciseFoot>}>
    <div className={`exercise-answers stress-grid${hidden ? ' stress-hidden' : ''}`} style={answerColumns(words.length)}>{words.map(item => <button key={spelling(item)} type="button" className="exercise-answer stress-card" aria-label={spelling(item)}
      onClick={() => setCurrent(all.indexOf(item))}><span className="exercise-picture" aria-hidden="true">{item.picture}</span><Word word={item} /></button>)}</div>
    <dialog ref={dialog} className="stress-dialog" aria-label={word ? spelling(word) : undefined} onClose={() => setCurrent(null)}
      onClick={event => { if (event.target === event.currentTarget) setCurrent(null); }}
      onKeyDown={event => { if (event.key === 'ArrowLeft') move(-1); if (event.key === 'ArrowRight') move(1); }}>
      {word && <div className="stress-dialog-content">
        <button type="button" className="stress-close" aria-label={text('Жабу', 'Закрыть')} onClick={() => setCurrent(null)}>✕</button>
        <span className="stress-picture" aria-hidden="true">{word.picture}</span><Word word={word} />
        <div className="lesson-actions">
          <button type="button" className="btn btn-secondary" aria-label={text('Алдыңғы', 'Предыдущее')} onClick={() => move(-1)}>‹</button>
          <button type="button" className="btn btn-secondary" aria-label={text('Келесі', 'Следующее')} onClick={() => move(1)}>›</button>
        </div>
      </div>}
    </dialog>
  </LessonScreen>;
}
