import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnswerMark, AnswersLabel, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, Verdict, type Result } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import type { PresenceRuntime } from '../runtime/voicePresence';
import { canAnswer, type PresenceSnapshot } from '../voicePresence/store';
import { presenceCopy } from '../voicePresence/content';
import '../voicePresence/voicePresence.css';

const problems: (string | null)[] = ['unsupported', 'noVideo', 'noVoice', 'failed', 'cameraFailed', 'saveFailed'];

function PresenceLesson({ runtime, state }: { runtime: PresenceRuntime; state: PresenceSnapshot }) {
  const { store, video, recorder } = runtime, copy = presenceCopy[state.locale], navigator = useNavigator();
  const root = useRef<HTMLElement>(null), playerRef = useRef<HTMLVideoElement>(null), cameraRef = useRef<HTMLVideoElement>(null);
  useLayoutEffect(() => video.attach(playerRef.current!), [video]);
  useEffect(() => {
    const camera = cameraRef.current!, stream = state.camera;
    camera.srcObject = stream;
    if (stream) void camera.play().catch(() => { if (camera.srcObject === stream) store.failRecording(); });
    return () => { camera.pause(); camera.srcObject = null; };
  }, [state.camera, store]);
  const wrong = state.message === 'wrong';
  useEffect(() => {
    const action = state.phase === 'complete' || state.answered ? 'continue' : 'play';
    root.current?.querySelector<HTMLButtonElement>(`[data-act="${action}"]:not([hidden])`)?.focus({ preventScroll: true });
  }, [state.phase, state.index, state.answered, state.ready, wrong]);
  const { phase, index, locale } = state, question = phase === 'question', complete = phase === 'complete', guided = phase === 'example' || question;
  const step = phase === 'preview' ? copy.preview : phase === 'example' ? (index === 0 ? copy.exampleVoice : copy.exampleSilent)
    : question ? copy.question : complete ? copy.complete : '';
  const next = complete ? copy.restart : phase === 'preview' ? copy.confirm : phase === 'example' ? (index === 0 ? copy.nextExample : copy.begin) : copy.next;
  const result: Result = question ? state.answered ? 'correct' : wrong ? 'wrong' : undefined : undefined, open = canAnswer(state);
  const showNext = complete || (state.watched && !state.playing && (!question || state.answered)), voiced = state.questions[index];
  return <section ref={root} className="exercise voice-presence" data-result={result} data-react-owned="true" data-i18n-managed="true" data-card-audio="true"
    aria-labelledby="voicePresenceTitle" lang={locale}>
    <ExerciseBar back={locale === 'ru' ? 'Назад' : 'Артқа'} backLabel={copy.back} onBack={() => navigator.navigate('grade0SoundsMenu')} destination="grade0SoundsMenu"
      index={guided ? index : undefined} total={guided ? 2 : undefined} />
    <ExerciseMain fitKey={[phase, index, locale, state.message, state.ready, state.capture, Boolean(state.camera), result].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="voicePresenceTitle" locale={locale} index={question ? index : undefined} result={result} title={copy.title} answer={(voiced ? copy.yes : copy.no).toLowerCase()} retry={copy.again} />
        <p className="instruction" data-part="step" aria-live="polite" hidden={!step || Boolean(result)}>{step}</p>
        <div className="exercise-card voice-teacher" data-part="setup" hidden={phase !== 'setup' && phase !== 'preview'}>
          <label htmlFor="voicePresenceFile">{copy.choose}</label>
          <p id="voicePresenceGuide">{copy.guide}</p>
          <input key={state.fileReset} id="voicePresenceFile" type="file" accept="video/*" aria-describedby="voicePresenceGuide"
            disabled={state.capture !== 'idle'} onChange={event => void store.loadSource(event.currentTarget.files?.[0])} />
          <div className="voice-controls">
            <button type="button" className="btn btn-secondary" data-act="record" hidden={state.capture !== 'idle' || !recorder.available()} onClick={() => void store.record()}>{copy.record}</button>
            <button type="button" className="btn" data-act="finishRecording" hidden={state.capture !== 'recording'} onClick={store.finishRecording}>{copy.finishRecording}</button>
            <button type="button" className="btn btn-secondary" data-act="cancelRecording" hidden={state.capture === 'idle'} onClick={store.cancelRecording}>{copy.cancelRecording}</button>
          </div>
          <video ref={cameraRef} data-part="camera" aria-label={copy.camera} muted playsInline hidden={!state.camera} />
        </div>
        <video ref={playerRef} data-part="video" aria-label={copy.video} preload="metadata" playsInline disablePictureInPicture hidden={!state.ready || complete} />
        <p className="learning-feedback" data-part="feedback" data-message={state.message ?? ''} data-tone={problems.includes(state.message) ? 'error' : undefined} role="status">
          <Verdict result={result}>{state.message ? copy[state.message] : ''}</Verdict></p>
      </div>
      <div className="exercise-choices" data-part="choices" hidden={!question}>
        <AnswersLabel locale={locale} locked={!open && !result} result={result} />
        <div className="exercise-answers" style={answerColumns(2)}>{([true, false] as const).map(choice => {
          const tone = result === 'correct' ? choice === voiced ? result : undefined : result === 'wrong' && choice !== voiced ? result : undefined;
          return <button key={String(choice)} type="button" className="exercise-answer" data-act={choice ? 'yes' : 'no'} data-tone={tone} disabled={!open} onClick={() => store.answer(choice)}>
            <span className="exercise-picture" aria-hidden="true">{choice ? '🔊' : '🔇'}</span><span className="exercise-caption">{choice ? copy.yes : copy.no}</span><AnswerMark tone={tone} /></button>;
        })}</div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={locale} result={result} locked={question && !open && !result} tip={question ? copy.lips : phase === 'setup' || phase === 'preview' ? copy.teacher : complete ? undefined : copy.lips}>
      {state.saved === false && <button type="button" className="btn btn-secondary" data-act="save" onClick={store.saveResult}>{copy.retrySave}</button>}
      <button type="button" className={`btn ${showNext ? 'btn-secondary' : 'exercise-next'}`} data-act="play" hidden={!state.ready || state.answered || complete} aria-pressed={state.playing}
        onClick={() => { if (state.playing) store.stop(); else void store.play(); }}>
        {state.playing ? copy.stop : state.watched || wrong ? copy.replay : phase === 'preview' ? copy.previewPlay : copy.watch}
      </button>
      <button type="button" className="btn exercise-next" data-act="continue" hidden={!showNext} onClick={store.next}>{next}</button>
    </ExerciseFoot>
  </section>;
}

export function VoicePresencePractice({ runtime }: { runtime: PresenceRuntime }) {
  const state = useSyncExternalStore(runtime.store.subscribe, runtime.store.getSnapshot);
  if (!state.active) return null;
  const host = document.getElementById('voicePresenceScreen');
  return host ? createPortal(<PresenceLesson runtime={runtime} state={state} />, host) : null;
}
