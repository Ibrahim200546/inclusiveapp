import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, ResultButton, SoundSource, type Result } from '../exercise/ExerciseFrame';
import { useNavigator } from '../navigation/navigationContext';
import { classContext } from '../learning/content';
import { deviceNote } from '../learning/taskState';
import { freeSpan, rhythmCopy, rhythmLevels, rhythmPads, rhythmRounds, rhythmSpan, usedRhythmPads, type RhythmBeat, type RhythmPad } from '../repeatRhythm/content';
import type { RhythmStore } from '../repeatRhythm/store';
import '../repeatRhythm/rhythm.css';

const padStyle = (pad: RhythmPad) => ({ '--c': rhythmPads[pad].color, '--b': rhythmPads[pad].border, '--r': rhythmPads[pad].radius }) as CSSProperties;

/** «Ырғақты қайталау»: listen to the beats, then repeat them on the pads. Free play has pads only. */
function RhythmExercise({ store }: { store: RhythmStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), navigator = useNavigator(), copy = rhythmCopy(state.locale);
  const section = useRef<HTMLElement>(null), listenButton = useRef<HTMLButtonElement>(null), firstPad = useRef<HTMLButtonElement>(null), previousPhase = useRef(state.phase);
  const free = state.level < 0, pads: RhythmPad[] = free ? [0, 1, 2, 3] : usedRhythmPads(state.pattern);
  const enabled = state.phase === 'repeat' || state.phase === 'free', finished = state.phase === 'result';
  const result: Result = finished ? state.success ? 'correct' : 'wrong' : undefined;
  // A solved round is counted at once, but its number stays until the child moves on.
  const round = Math.min(rhythmRounds - 1, state.rounds - Number(result === 'correct'));
  useLayoutEffect(() => {
    if (previousPhase.current !== state.phase && (document.activeElement === document.body || section.current?.contains(document.activeElement))) {
      if (state.phase === 'repeat') firstPad.current?.focus({ preventScroll: true });
      if (state.phase === 'idle') listenButton.current?.focus({ preventScroll: true });
      if (state.phase === 'result') section.current?.querySelector<HTMLElement>('.exercise-next')?.focus({ preventScroll: true });
    }
    previousPhase.current = state.phase;
  }, [state.phase]);
  useLayoutEffect(() => () => store.pause(), [store]);
  const notes = (beats: RhythmBeat[], answer: boolean) => beats.map((beat, index) => <span key={index}
    className={`rhythm-note${answer && finished ? state.matches[index] ? ' ok' : ' miss' : ''}`}
    data-pad={beat.pad} data-time={Math.round(beat.time)} style={{ ...padStyle(beat.pad), '--x': Math.max(0, Math.min(1, beat.time / (free ? freeSpan : rhythmSpan(state.pattern)))) } as CSSProperties}
    aria-label={`${copy.pads[beat.pad]}${answer && finished ? state.matches[index] ? ' ✓' : ' ×' : ''}`}>
    <span aria-hidden="true">{rhythmPads[beat.pad].icon}</span>{answer && finished && <small aria-hidden="true">{state.matches[index] ? '✓' : '×'}</small>}
  </span>);
  const listening = state.phase === 'starting' || state.phase === 'playing';
  return <section ref={section} className="exercise rhythm-practice" data-react-owned="true" data-i18n-managed="true" data-phase={state.phase} data-level={state.level} data-result={result}
    lang={state.locale} aria-labelledby="rhythmTitle" onKeyDown={event => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !/^[1-4]$/.test(event.key)) return;
      const pad = pads[Number(event.key) - 1];
      if (pad !== undefined && enabled) { event.preventDefault(); store.tap(pad); }
    }}>
    <ExerciseBar className="rhythm-bar" back={copy.back} note={classContext(state.grade, state.locale)} onBack={() => navigator.navigate('grade0SoundsMenu')} destination="grade0SoundsMenu"
      index={round} total={free ? undefined : rhythmRounds} />
    <ExerciseMain fitKey={[state.locale, state.level, pads.length, state.silent, state.saved, result].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="rhythmTitle" locale={state.locale} index={free ? undefined : round} result={result} answer title={copy.title} sub={result ? undefined : free ? copy.freeHint : copy.hint} />
        <div className="exercise-set"><div className="learning-stages exercise-strip rhythm-levels" role="group" aria-label={copy.levels}>{[...rhythmLevels.map((_, i) => i), -1].map(level => <button key={level} type="button"
          className={state.done.includes(level) ? 'done' : undefined} aria-pressed={level === state.level}
          aria-label={`${level < 0 ? copy.free : copy.level(level + 1)}${state.done.includes(level) ? ` — ${copy.done}` : ''}`} onClick={() => store.selectLevel(level)}>
          {level < 0 ? copy.free : level + 1}{state.done.includes(level) && <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>}</button>)}</div></div>
        <div className="exercise-card rhythm-stage">
          {!free && <SoundSource ref={listenButton} className="rhythm-listen" label={state.phase === 'idle' ? copy.listen : copy.replay}
            state={listening ? 'playing' : state.phase === 'idle' ? 'idle' : 'listened'} disabled={state.phase !== 'idle' && state.phase !== 'repeat'} onClick={() => void store.listen()} />}
          <div className="rhythm-text">
            <p className="rhythm-feedback learning-feedback" role="status">{result
              ? <><span className="exercise-sr-only">{state.success ? copy.success : copy.retry} </span>{state.success ? copy.solved(state.rounds) : copy.again}</> : copy[state.phase]}</p>
            {state.silent && <p className="rhythm-silent" role="status">{copy.silent}</p>}
            {!state.saved && <p className="rhythm-silent">{deviceNote(false, state.locale)}</p>}
          </div>
          <div className="rhythm-lanes">
            {!free && <><span className="rhythm-lane-label">{copy.sample}</span><div className="rhythm-track rhythm-sample" role="group" aria-label={copy.sample}>{notes(state.pattern.slice(0, state.shown), false)}</div></>}
            <span className="rhythm-lane-label">{copy.answer}</span><div className="rhythm-track rhythm-answer" role="group" aria-label={copy.answer}>{notes(state.taps, true)}</div>
          </div>
        </div>
      </div>
      <div className="exercise-choices">
        <div className="rhythm-pads" style={{ '--count': pads.length } as CSSProperties} data-count={pads.length}>{pads.map((pad, index) => <button key={pad} type="button" ref={index === 0 ? firstPad : undefined}
          className={`rhythm-pad${state.lit.includes(pad) ? ' hit' : ''}`} style={padStyle(pad)} aria-label={copy.pads[pad]} aria-keyshortcuts={String(index + 1)} data-pad={pad} disabled={!enabled}
          onPointerDown={event => { if (event.isPrimary && event.button === 0) { event.preventDefault(); event.currentTarget.focus({ preventScroll: true }); store.tap(pad); } }}
          onClick={event => { if (event.detail === 0) store.tap(pad); }}>
          <span className="rhythm-pad-icon" aria-hidden="true">{rhythmPads[pad].icon}</span><span className="rhythm-pad-word">{copy.pads[pad]}</span><kbd aria-hidden="true">{index + 1}</kbd>
        </button>)}</div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={state.locale} result={result} locked={!enabled && !finished} tip={enabled ? free ? copy.freeTip : copy.tip : finished ? copy.tip : copy.locked}>
      <ResultButton locale={state.locale} result={result} onNext={store.next} onRetry={store.next} />
    </ExerciseFoot>
  </section>;
}

export function RepeatRhythmPractice({ store }: { store: RhythmStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), host = document.querySelector<HTMLElement>('[data-repeat-rhythm-root]');
  return state.active && host ? createPortal(<RhythmExercise store={store} />, host) : null;
}
