import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain } from '../exercise/ExerciseFrame';
import { useNavigator } from '../navigation/navigationContext';
import { breathCopy, breathRows } from '../oneBreath/content';
import { classContext } from '../learning/content';
import type { BreathStore } from '../oneBreath/store';
import '../oneBreath/oneBreath.css';

/** «Бір тыныспен оқу»: the syllable pyramid opens row by row; a teacher listens, no microphone is used. */
export function OneBreathPractice({ store }: { store: BreathStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), navigator = useNavigator();
  const title = useRef<HTMLHeadingElement>(null), stage = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), go = useRef<HTMLButtonElement>(null);
  const settings = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => { if (state.active) title.current?.focus({ preventScroll: true }); }, [state.active]);
  useLayoutEffect(() => {
    if (state.step > 0) stage.current?.querySelector(`[data-row="${state.step}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [state.step]);
  if (!state.active) return null;
  const host = document.querySelector<HTMLElement>('[data-one-breath-root]');
  if (!host) return null;
  const copy = breathCopy[state.locale];
  const complete = state.step === state.levels;
  // The sheet covers the pyramid, so a new syllable closes it.
  const choose = (action: () => void) => { action(); settings.current?.removeAttribute('open'); go.current?.focus({ preventScroll: true }); };
  return createPortal(<section className="exercise breath-practice" data-react-owned="true" data-i18n-managed="true" data-card-audio="true"
    data-step={state.step} data-complete={complete} lang={state.locale} aria-labelledby="breathTitle">
    <ExerciseBar back={copy.back} note={classContext(state.grade, state.locale)} onBack={() => navigator.navigate('grade0TynysByMenu')} destination="grade0TynysByMenu"
      index={state.step - 1} total={state.levels} />
    <ExerciseMain fitKey={[state.syllable, state.levels, state.saved, state.locale].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="breathTitle" ref={title} locale={state.locale} title={copy.title} sub={copy.hint} />
        <div className="exercise-set">
          <div className="exercise-tools"><details ref={settings}>
            <summary>{copy.settings}</summary>
            <div className="exercise-sheet breath-settings">
              <form className="breath-own" onSubmit={event => {
                event.preventDefault(); store.apply();
                if (store.getSnapshot().invalid) input.current?.focus(); else choose(() => {});
              }}>
                <label htmlFor="breathOwn">{copy.own}</label>
                <div><input ref={input} id="breathOwn" className="exercise-input" type="text" value={state.draft} maxLength={3} autoComplete="off" spellCheck={false}
                  aria-invalid={state.invalid} aria-describedby={state.invalid ? 'breathInputError' : undefined}
                  onChange={event => store.edit(event.target.value)} />
                <button type="submit" className="btn btn-secondary">{copy.apply}</button></div>
                {state.invalid && <p id="breathInputError" role="alert">{copy.empty}</p>}
              </form>
              <div className="breath-picker-actions">
                <button type="button" className="btn btn-secondary" onClick={() => choose(store.nextSyllable)}>{copy.nextSyllable}</button>
                <button type="button" className="btn btn-secondary" onClick={() => choose(store.randomSyllable)}>{copy.random}</button>
              </div>
              <label className="breath-levels">{copy.rows} <select id="breathRows" value={state.levels} onChange={event => store.setLevels(Number(event.target.value))}>
                {breathRows.map(rows => <option key={rows} value={rows}>{copy.rowCount(rows)}</option>)}</select></label>
              <p className="breath-note">{copy.note}</p>
            </div>
          </details></div>
          <div className="learning-stages exercise-strip" role="group" aria-label={copy.choose}>{state.presets.map(syllable => <button key={syllable} type="button"
            className="breath-chip" aria-pressed={syllable === state.syllable} lang="kk" onClick={() => store.select(syllable)}>{syllable}</button>)}</div>
        </div>
      </div>
      <div className="exercise-choices">
        <div ref={stage} className="exercise-card breath-stage" role="group" aria-label={copy.pyramid}
          style={{ '--letters': state.syllable.length * state.levels, '--gaps': state.levels - 1 } as CSSProperties}>{Array.from({ length: state.levels }, (_, index) => {
          const row = index + 1, waiting = state.step > 0 && row > state.step;
          const current = row === state.step, read = row < state.step;
          return <button key={row} type="button" className={`breath-row${current ? ' current' : ''}${read ? ' read' : ''}${waiting ? ' waiting' : ''}${state.flashed === row ? ' flashed' : ''}`}
            data-row={row} style={{ '--row-width': `${30 + 70 / (state.levels - 1) * index}%` } as CSSProperties}
            disabled={waiting} aria-current={current ? 'step' : undefined}
            aria-label={`${read ? copy.read : copy.row} ${row}${waiting ? '' : `: ${state.syllable.repeat(row)}`}`}
            onClick={() => store.flash(row)}><span aria-hidden="true">{waiting ? '\u00a0' : Array.from({ length: row }, (_, repeat) =>
              <span className="breath-syllable" key={repeat}>{state.syllable}</span>)}</span></button>;
        })}</div>
        <p className="breath-saved learning-feedback" role="status" data-tone={state.saved === false ? 'error' : undefined}>
          <span className="exercise-sr-only">{state.step} / {state.levels}. </span>{state.saved === null ? '' : state.saved ? copy.saved : copy.unsaved}</p>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={state.locale} tip={copy.tip}>
      <button type="button" className="btn btn-secondary breath-review" disabled={!complete || state.reviewed} onClick={store.review}>{state.reviewed ? copy.reviewed : copy.review}</button>
      <button ref={go} type="button" className="btn exercise-next breath-go" onClick={store.advance}>{complete ? copy.repeat : state.step ? copy.next : copy.start}</button>
    </ExerciseFoot>
  </section>, host);
}
