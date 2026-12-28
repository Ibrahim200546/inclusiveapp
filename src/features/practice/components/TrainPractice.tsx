import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnswerMark, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, type Result } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import { trainCopy, trainFeedback } from '../train/copy';
import { isBusy, type TrainStore } from '../train/store';
import '../train/train.css';

/** «Пойыз»: the child picks a vowel, says it, and the train goes while the voice is heard. */
export function TrainPractice({ store }: { store: TrainStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), navigator = useNavigator();
  const start = useRef<HTMLButtonElement>(null), stop = useRef<HTMLButtonElement>(null), main = useRef<HTMLButtonElement>(null);
  const copy = trainCopy[state.locale], busy = isBusy(state.status);
  const ended = ['complete', 'incorrect', 'error'].includes(state.status), train = busy || ended;
  const result: Result = state.status === 'complete' ? 'correct' : state.status === 'incorrect' ? 'wrong' : undefined;
  useEffect(() => {
    if (!state.active) return;
    if (state.status === 'loading') stop.current?.focus({ preventScroll: true });
    else if (['complete', 'incorrect', 'error'].includes(state.status)) main.current?.focus({ preventScroll: true });
    else if (state.status === 'stopped') start.current?.focus({ preventScroll: true });
  }, [state.active, state.status]);
  const host = document.getElementById('g0Task2');
  if (!state.active || !host) return null;
  const retry = <button key="retry" type="button" id="trainVoiceRetry" className={`btn ${result === 'correct' ? 'btn-secondary' : 'exercise-next'}`} ref={result === 'correct' ? undefined : main} onClick={() => { void store.start(); }}>{copy.retry}</button>;
  const choose = <button key="choose" type="button" id="trainVoiceChoose" className={`btn ${result === 'correct' ? 'exercise-next' : 'btn-secondary'}`} ref={result === 'correct' ? main : undefined} onClick={store.newLetters}>{copy.choose}</button>;
  return createPortal(<section className="exercise train-practice" data-react-owned="true" data-i18n-managed="true" data-card-audio="true"
    data-status={state.status} data-result={result} aria-labelledby="trainTitle" lang={state.locale}>
    <ExerciseBar className="train-bar" back={copy.back} onBack={() => navigator.navigate('grade0VoiceMenu')} destination="grade0VoiceMenu" />
    <ExerciseMain fitKey={[state.locale, state.status, state.letters.join('')].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="trainTitle" locale={state.locale} index={0} result={result} answer title={copy.title} sub={train ? undefined : copy.intro} />
        {!train && <div className="exercise-row">
          <div className="exercise-setting" id="phonemeControls"><label className="exercise-sr-only" htmlFor="phonemeMode">{copy.mode}</label>
            <select id="phonemeMode" value={state.mode} onChange={event => store.setMode(event.target.value === 'short' ? 'short' : 'long')}>
              <option value="short">{copy.short}</option><option value="long">{copy.long}</option>
            </select></div>
          <div className="exercise-tools"><details><summary>{copy.about}</summary><div className="exercise-sheet"><p id="trainVoiceNote">{copy.note}</p></div></details></div>
        </div>}
        <p id="voiceFeedback" role="status" className="learning-feedback" data-tone={result ?? (state.status === 'error' || state.preview === 'error' ? 'error' : undefined)}>{trainFeedback(state)}</p>
      </div>
      <div className="exercise-choices">
        {train ? <div id="voiceTrainContainer" className="exercise-card train-road">
          <b className="train-letter" lang="kk" aria-hidden="true">{state.selected}<AnswerMark tone={result} /></b>
          <div className="train-track">
            <span id="trainIcon" aria-hidden="true" style={{ left: `calc((100% - 1.25em) * ${state.progress / 100})` }}>🚂</span>
            <div className="train-rail" role="progressbar" aria-label={copy.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(state.progress)}>
              <i id="voiceProgressBar" style={{ width: `${state.progress}%` }} /></div>
          </div>
          <p id="trainVoiceEvidence">{state.evidence ? state.evidence.phase === 'signal' ? copy.signal : `${copy.score}: ${state.evidence.score || 0}%` : ''}</p>
        </div> : <>
          <p className="exercise-answers-label" id="trainLettersLabel">{copy.letters}</p>
          <div id="trainLetters" className="exercise-answers" role="group" aria-labelledby="trainLettersLabel" style={answerColumns(state.letters.length)}>
            {state.letters.map(letter => <button type="button" key={letter} className="exercise-answer" data-plain data-short lang="kk"
              aria-label={state.locale === 'kk' ? `${letter} ${copy.select}` : `${copy.select} ${letter}`} aria-pressed={state.selected === letter}
              onClick={() => { void store.select(letter); }}>{letter}</button>)}
          </div>
        </>}
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={state.locale} result={result} tip={busy ? copy.speak : copy.pick}>
      {busy ? <button key="stop" type="button" id="trainVoiceStop" className="btn btn-secondary" ref={stop} onClick={store.stop}>{copy.stop}</button>
        : ended ? result === 'correct' ? [retry, choose] : [choose, retry]
        : [choose, <button key="start" type="button" id="trainVoiceStart" className="btn exercise-next" ref={start} disabled={!state.selected} onClick={() => { void store.start(); }}>{copy.begin}</button>]}
    </ExerciseFoot>
  </section>, host);
}
