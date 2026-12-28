import { Fragment, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { FrogRuntime } from '../runtime/frog';
import type { AlphabetAudio } from '../runtime/reading';
import { AlphabetSheet } from '../exercise/AlphabetSheet';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, type Result } from '../exercise/ExerciseFrame';
import { frogCopy, frogSteps, frogVowels, frogWords } from '../frog/content';
import { useNavigator } from '../navigation/navigationContext';
import '../frog/frog.css';

/** «Оқы және белгіле»: the frog jumps from syllable to syllable, one word on the screen at a time. */
function FrogExercise({ runtime, alphabet }: { runtime: FrogRuntime; alphabet: AlphabetAudio }) {
  const { store, animation } = runtime, state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const navigator = useNavigator(), copy = frogCopy(state.locale);
  const field = useRef<HTMLDivElement>(null), character = useRef<HTMLDivElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null), previousStatus = useRef(state.status);
  useLayoutEffect(() => {
    if (!field.current || !character.current) return;
    const detach = animation.attach({ field: field.current, character: character.current }, store.pause);
    return () => { store.pause(); detach(); };
  }, [animation, store]);
  useLayoutEffect(() => { animation.place(state.position); }, [animation, state.position, state.status]);
  useLayoutEffect(() => {
    if (previousStatus.current === 'running' && state.status !== 'running' && document.activeElement === document.body) actionButton.current?.focus({ preventScroll: true });
    previousStatus.current = state.status;
  }, [state.status]);
  const word = state.activeWord ?? 0, complete = state.status === 'complete', result: Result = complete ? 'correct' : undefined;
  const status = copy[state.status === 'idle' ? 'ready' : state.status];
  const action = complete ? copy.restart : ['paused', 'error'].includes(state.status) ? copy.resume : state.completedWords ? copy.next : copy.start;
  return <section className="exercise frog-practice" data-react-owned="true" data-i18n-managed="true" data-status={state.status} data-result={result}
    lang={state.locale} aria-labelledby="frogTitle">
    <ExerciseBar className="frog-bar" back={copy.back} onBack={() => navigator.navigate('grade0VoiceMenu')} destination="grade0VoiceMenu" index={word} total={frogWords.length} />
    <ExerciseMain fitKey={[state.locale, complete].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="frogTitle" locale={state.locale} index={word} result={result} answer title={copy.title} sub={result ? undefined : copy.instruction} />
        <AlphabetSheet locale={state.locale} audio={alphabet} onOpen={store.pause} />
      </div>
      <div className="exercise-choices">
        <div className="exercise-card frog-pond" id="frogCardContainer" ref={field} lang="kk">
          <div id="frog-character" ref={character} aria-hidden="true">
            <svg viewBox="0 0 64 64" width="100%" height="100%">
              <g fill="#43a047"><path d="M12 42 Q2 42 2 32 Q2 22 15 25 Q20 10 32 10 Q44 10 49 25 Q62 22 62 32 Q62 42 52 42"/><ellipse cx="32" cy="45" rx="22" ry="15"/></g>
              <circle cx="22" cy="22" r="5" fill="white"/><circle cx="42" cy="22" r="5" fill="white"/>
              <circle cx="22" cy="22" r="2" fill="black"/><circle cx="42" cy="22" r="2" fill="black"/>
              <path d="M25 48 Q32 55 39 48" stroke="#1b5e20" strokeWidth="2" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          {/* All words share one place and only one is visible: the card keeps its size, and the frog can aim at the next word before it appears. */}
          {frogWords.map((text, index) => <div key={text} id={`frog-card-${index}`} role="group" aria-label={text} className={`frog-card${word === index ? ' active-word' : ''}`}>
            {frogSteps.filter(step => step.wordIndex === index).map(step => <Fragment key={step.index}>
              {step.syllableIndex > 0 && <span className="frog-separator" aria-hidden="true">-</span>}
              <span className="frog-syllable" data-frog-step={step.index} aria-hidden="true">
                {Array.from(step.text).map((letter, i) => <span key={i} className={frogVowels.has(letter) ? 'frog-vowel' : 'frog-consonant'}>{letter}</span>)}
                <span className={`frog-syllable-drop${step.index < state.markedCount ? ' visible' : ''}`}><svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M12 2c-5.33 5.33-8 8-8 11 0 4.42 3.58 8 8 8s8-3.58 8-8c0-3-2.67-5.67-8-11z"/></svg></span>
              </span>
            </Fragment>)}
          </div>)}
        </div>
        <p id="frogStatus" className="learning-feedback" role="status" data-tone={state.status === 'error' ? 'error' : undefined}>{status} <span className="exercise-sr-only">{copy.progress(state.completedWords)}</span></p>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={state.locale} result={result} tip={copy.tip}>
      <button type="button" id="frogResetBtn" className="btn btn-secondary" disabled={state.status === 'idle' || complete} onClick={() => { store.reset(); actionButton.current?.focus({ preventScroll: true }); }}>{copy.reset}</button>
      <button type="button" id="frogActionBtn" ref={actionButton} className="btn exercise-next" disabled={state.status === 'running'} onClick={() => void store.advance()}>{action}</button>
    </ExerciseFoot>
  </section>;
}

export function FrogPractice({ runtime, alphabet }: { runtime: FrogRuntime; alphabet: AlphabetAudio }) {
  const state = useSyncExternalStore(runtime.store.subscribe, runtime.store.getSnapshot);
  const host = document.querySelector<HTMLElement>('[data-frog-root]');
  return state.active && host ? createPortal(<FrogExercise runtime={runtime} alphabet={alphabet} />, host) : null;
}
