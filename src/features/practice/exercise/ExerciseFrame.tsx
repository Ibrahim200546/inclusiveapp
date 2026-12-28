import { forwardRef, useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Mascot } from '../menu/Mascot';
import type { Locale } from '../learning/content';

/*
 * The shared frame of the answer exercises (Figma «EduCorex · Redesign», frames 13–24):
 * a bar with the way back and progress, a sound card, answer cards and a bottom bar.
 * An answer is judged in place: the heading, the card and the bottom bar change, no dialog opens.
 * A task always fits the screen; ExerciseMain shrinks one that is too long for it.
 * Styles: exercise/exercise.css. The page takes the new palette while `.exercise` is on screen.
 */

const pick = (locale: Locale, kk: string, ru: string) => locale === 'ru' ? ru : kk;

export function ExerciseBar({ back, backLabel, onBack, note, index, total, className = '', destination, countClass = '', countId }: {
  /** Visible text; `backLabel` is the full accessible name. */
  back: string; backLabel?: string; onBack(): void; note?: string; className?: string; countClass?: string; countId?: string; destination?: string;
  /** Zero-based number of the current task; the bar shows no progress without `total`. */
  index?: number; total?: number;
}) {
  const current = Math.min((index ?? 0) + 1, total ?? 1);
  return <header className={`exercise-bar ${className}`}>
    <button type="button" className="exercise-back" data-exercise-back="" data-destination={destination} aria-label={backLabel} onClick={onBack}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5m6-6-6 6 6 6" /></svg><span>{back}</span></button>
    {note && <span className="exercise-note">{note}</span>}
    {Boolean(total) && <div className="exercise-progress">
      <p id={countId} className={`exercise-count ${countClass}`}>{current} / {total}</p>
      <div className="exercise-steps" aria-hidden="true">{total! <= 12
        ? Array.from({ length: total! }, (_, step) => <i key={step} className={step < current ? 'is-done' : undefined} />)
        : <i className="is-part" style={{ '--part': current / total! } as CSSProperties} />}</div>
    </div>}
  </header>;
}

/** The verdict on the last answer. */
export type Result = 'correct' | 'wrong' | undefined;

const smallest = .6;
/** The area between the bars. `fitKey` names everything that changes the height of the task. */
export function ExerciseMain({ children, fitKey, className = '', ...rest }: { children: ReactNode; fitKey: string; className?: string; [data: `data-${string}`]: string | undefined }) {
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = main.current!;
    const fit = () => {
      let scale = 1;
      node.style.setProperty('--fit', '1');
      while (node.scrollHeight > node.clientHeight + 1 && scale > smallest) {
        scale = Math.max(smallest, scale - .04); node.style.setProperty('--fit', scale.toFixed(2));
      }
    };
    fit();
    let live = true; void document.fonts?.ready.then(() => { if (live) fit(); });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    observer?.observe(node);
    return () => { live = false; observer?.disconnect(); };
  }, [fitKey]);
  return <main ref={main} className={`exercise-main ${className}`} {...rest}>{children}</main>;
}

/** The task's heading. After an answer it says how it went, as the design does. */
export const ExerciseHead = forwardRef<HTMLHeadingElement, {
  id?: string; locale: Locale; index?: number; result?: Result; title: string; lang?: string; eyebrow?: string; sub?: string; subClass?: string;
  /** The right answer in words, or true when a teacher confirmed the work. */
  answer?: string | boolean; retry?: string;
}>(({ id, locale, index, result, title, lang, eyebrow, sub, subClass = 'instruction', answer, retry }, ref) => {
  const number = (index ?? 0) + 1;
  return <div className="exercise-head">
    <p className="exercise-eyebrow" lang={!result && eyebrow ? 'kk' : undefined}>{result === 'wrong' ? pick(locale, 'Қате — бұл қорқынышты емес', 'Ошибаться не страшно')
      : result === 'correct' ? pick(locale, `${number}-тапсырма аяқталды`, `Задание ${number} выполнено`)
      : eyebrow || (index !== undefined && pick(locale, `${number}-тапсырма`, `Задание ${number}`))}</p>
    <h2 id={id} ref={ref} tabIndex={-1} lang={result ? undefined : lang}>{result === 'wrong' ? pick(locale, 'Тағы бір рет ойланып көр', 'Подумай ещё раз')
      : result === 'correct' ? answer === true ? pick(locale, 'Жарайсың!', 'Молодец!') : pick(locale, 'Жарайсың, дұрыс таптың!', 'Молодец, правильно!') : title}</h2>
    {(sub || retry) && <p className={subClass}>{result === 'wrong' && retry ? retry
      : result === 'correct' && typeof answer === 'string' ? pick(locale, `Дұрыс жауап — ${answer}.`, `Правильный ответ — ${answer}.`) : sub}</p>}
  </div>;
});
ExerciseHead.displayName = 'ExerciseHead';

const tipIcons = {
  locked: <><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  open: <><path d="M11 5 6.5 9H3v6h3.5l4.5 4z" /><path d="M15 9a4.2 4.2 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12" /></>,
  correct: <path d="m5 12.5 4.5 4.5L19 7.5" />,
};
/** The line under the answers and the bottom bar with the task's main button. */
export function ExerciseFoot({ locale, result, locked = false, tip, children }: {
  locale: Locale; result?: Result; locked?: boolean; tip?: string; children?: ReactNode;
}) {
  const kind = result === 'correct' ? 'correct' : locked ? 'locked' : 'open';
  return <footer className="exercise-foot">
    <p className="exercise-tip" data-kind={kind}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{tipIcons[kind]}</svg><span>{
      kind === 'correct' ? pick(locale, 'Кішкентай қадам — үлкен жетістік!', 'Маленький шаг — большой успех!')
        : tip || (locked ? pick(locale, 'Дыбысты қос, сонда жауаптар ашылады.', 'Включи звук, и ответы откроются.')
          : pick(locale, 'Жазбаны қайта тыңдауға болады.', 'Запись можно послушать ещё раз.'))}</span></p>
    <div className="exercise-actions"><p className="exercise-star"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7l5.6-.7z" /></svg>
      {pick(locale, 'Әр қадам — жаңа жетістік.', 'Каждый шаг — новый успех.')}</p>{children}</div>
  </footer>;
}

/** The button after an answer: on to the next task, or listen and try again. It takes the focus the locked answer lost. */
export function ResultButton({ locale, result, onNext, onRetry, className = '', disabled, speech }: {
  locale: Locale; result: Result; onNext(): void; onRetry?(): void; className?: string; disabled?: boolean; speech?: boolean;
}) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (result === 'correct') button.current?.focus({ preventScroll: true }); }, [result]);
  if (result === 'correct') return <button key="next" ref={button} type="button" className={`btn exercise-next ${className}`} disabled={disabled}
    data-speech-next={speech ? '' : undefined} onClick={onNext}>{pick(locale, 'Келесі', 'Дальше')}</button>;
  return result === 'wrong' && onRetry ? <button key="retry" type="button" className="btn exercise-next exercise-retry" onClick={onRetry}>{pick(locale, 'Қайталап көр', 'Попробовать ещё')}</button> : null;
}

/** A verdict that the heading already shows; screen readers still hear it from the status line. */
export const Verdict = ({ result, children }: { result: Result; children: ReactNode }) => result ? <span className="exercise-sr-only">{children}</span> : <>{children}</>;

export type SourceState = 'idle' | 'playing' | 'listened';
/** The round sound button. Its rings move only while the recording plays. */
export const SoundSource = forwardRef<HTMLButtonElement, {
  id?: string; label: string; state: SourceState; disabled?: boolean; onClick(): void; className?: string; restart?: boolean; speech?: boolean;
}>(({ id, label, state, disabled, onClick, className = '', restart, speech }, ref) =>
  <button ref={ref} id={id} type="button" className={`exercise-source ${className}`} data-state={state} aria-label={label} aria-busy={state === 'playing'}
    disabled={disabled} data-speech-play={speech ? '' : undefined} onClick={onClick}>
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{restart
      ? <><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5" /><path d="M4 3.5v5h5" /></>
      : <><path d="M11 5 6.5 9H3v6h3.5l4.5 4z" /><path d="M15 9a4.2 4.2 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12" /></>}</svg>
  </button>);
SoundSource.displayName = 'SoundSource';

/** The sound card with the companion's short hint beside it (wide screens only). */
export function ExerciseStage({ locale, state, children }: { locale: Locale; state: SourceState; children: ReactNode }) {
  const hint = {
    idle: pick(locale, 'Үлкен батырманы бас. Дыбысты тыңда.', 'Нажми большую кнопку. Послушай звук.'),
    playing: pick(locale, 'Шеңберлер қозғалса, дыбыс шығып тұр.', 'Круги движутся, значит, звук играет.'),
    listened: pick(locale, 'Есіңде ме? Дыбысты қайта тыңдауға болады.', 'Не запомнил? Звук можно послушать ещё раз.'),
  }[state];
  return <div className="exercise-stage">
    <div className="exercise-card">{children}</div>
    <aside className="exercise-hint">
      <div><Mascot /><b>{pick(locale, 'Бірге үйренеміз!', 'Учимся вместе!')}</b></div>
      <p>{hint}</p><small>{pick(locale, 'Асықпа, сенің қолыңнан келеді.', 'Не спеши, у тебя получится.')}</small>
    </aside>
  </div>;
}

export function AnswersLabel({ locale, locked, result }: { locale: Locale; locked: boolean; result?: Result }) {
  return <p className="exercise-answers-label" data-locked={locked}>{result === 'correct' ? pick(locale, 'Дұрыс жауап', 'Правильный ответ')
    : locked ? pick(locale, 'Жауаптар әзірге жабық', 'Ответы пока закрыты') : pick(locale, 'Жауабыңды таңда', 'Выбери ответ')}</p>;
}

export type Tone = 'correct' | 'wrong' | undefined;
/** The tick or «try again» sign: an answer's state is never shown by colour alone. */
export function AnswerMark({ tone }: { tone: Tone }) {
  return tone ? <svg className="exercise-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{tone === 'correct'
    ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5" /><path d="M4 3.5v5h5" /></>}</svg> : null;
}
