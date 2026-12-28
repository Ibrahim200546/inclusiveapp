import { useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { classContext, labels } from '../learning/content';
import type { Feedback, ListeningSnapshot, ListeningStore, SoundLibrary } from '../learning/listeningStore';
import type { Answer } from '../learning/session';
import { AnswerMark, AnswersLabel, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, ExerciseStage, ResultButton, SoundSource, Verdict, type Result, type SourceState, type Tone } from '../exercise/ExerciseFrame';
import { InstrumentAnswer } from '../exercise/InstrumentAnswer';
import { answerColumns, plainTitle } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import { NumberDrawing } from './NumberDrawing';

// Shared visual language of the listening exercises.
const digits = [
  'M17 7 C3 8 1 41 12 42 C25 43 31 5 17 7Z', 'M7 17 L19 7 L14 42 M5 42 L25 42',
  'M5 16 C11 0 34 7 22 21 L3 41 L26 41', 'M6 9 C29 0 33 18 15 23 C34 18 29 46 5 40',
  'M20 6 L3 29 L29 29 M24 7 L18 43', 'M29 7 L11 7 L6 24 C32 13 33 46 4 40',
  'M28 7 C8 10 0 37 12 42 C32 46 34 21 13 25', 'M4 8 L31 8 C20 18 15 29 10 43',
  'M17 23 C-2 16 13 0 25 8 C36 20 2 27 5 38 C10 53 39 32 17 23Z', 'M25 25 C-2 34 4 4 22 7 C38 12 19 39 7 43',
];
function HandwrittenNumber({ value }: { value: string }) {
  return <svg viewBox={`0 0 ${value.length * 36 + 8} 52`} aria-hidden="true" className="handwritten-number">
    {[...value].map((char, index) => <path key={index} d={digits[Number(char)]} transform={`translate(${index * 36 + 8} 2) skewX(-9)`} />)}
  </svg>;
}
const messages: Record<Feedback, [string, string]> = {
  prompt: ['Тыңда да, таңда.', 'Послушайте и выберите.'], listening: ['Тыңдаңыз…', 'Слушайте…'],
  choose: ['Жауапты таңдаңыз.', 'Выберите ответ.'], correct: ['✓ Дұрыс!', '✓ Правильно!'],
  wrong: ['Қате. Тағы бір рет ойланып көр.', 'Ошибка. Подумай ещё раз.'],
  error: ['Дыбыс жүктелмеді. «Қайта тыңдау» батырмасын басыңыз.', 'Звук не загрузился. Нажмите «Слушать ещё раз».'],
  sample: ['Үлгіні тыңдаңыз…', 'Послушайте образец…'],
  compare: ['Естіген ырғаққа сәйкес жауапты таңдаңыз.', 'Выберите ответ, совпадающий с целевым ритмом.'],
  sampleError: ['Үлгі ойнатылмады. Қайталап көріңіз.', 'Не удалось проиграть образец. Повторите.'],
};
const stageLabels: Record<string, [string, string]> = {
  start: ['Бастапқы · 4', 'Начальный · 4'], extended: ['Кеңейтілген · 6', 'Расширенный · 6'],
  standard: ['Дыбыстар', 'Звуки'], additional: ['Қосымша +2 дыбыс', 'Дополнительно +2 звука'], vehicles: ['Көлік техникасы', 'Транспортная техника'],
};

function Answers({ snapshot, store }: { snapshot: ListeningSnapshot; store: ListeningStore }) {
  const [picked, setPicked] = useState<Answer | null>(null);
  const { request, profile, choices, ready, playing, state, locale, target, feedback } = snapshot;
  const numbers = request.mode === 'numbers', instruments = profile?.category === 'instruments';
  const disabled = !(ready || playing) || state.answered;
  return <div className={`exercise-answers ${numbers ? 'learning-number-grid' : 'learning-sound-options'}`} style={answerColumns(choices.length)}>
    {choices.map(choice => {
      const tone: Tone = state.answered && choice.value === target ? 'correct'
        : choice.value === picked && feedback === 'wrong' ? 'wrong' : undefined;
      return <button key={choice.value} type="button" className={`exercise-answer${instruments ? ' instrument-card' : ''}`} data-answer={choice.value} data-tone={tone}
        data-number={numbers ? choice.value : undefined} aria-label={choice[locale]} aria-pressed={state.answered && choice.value === target}
        disabled={disabled} style={numbers ? { '--ink-tilt': `${choice.tilt}deg` } as CSSProperties : undefined}
        onClick={() => { setPicked(choice.value); store.answer(choice.value); }}>
        {numbers ? <><HandwrittenNumber value={String(choice.value)} /><span className="exercise-sr-only">{choice[locale]}</span></>
          : instruments ? <InstrumentAnswer id={String(choice.value)} name={choice[locale]} fallback={choice.icon!} />
          : <><span className="exercise-picture" aria-hidden="true">{choice.icon}</span><span className="exercise-caption">{choice[locale]}</span></>}
        <AnswerMark tone={tone} />
      </button>;
    })}
  </div>;
}

export function ListeningPractice({ store, sounds }: { store: ListeningStore; sounds: SoundLibrary }) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const navigator = useNavigator(), listen = useRef<HTMLButtonElement>(null);
  const index = snapshot?.state.index ?? 0;
  // A new question starts from its sound, after «Next».
  useLayoutEffect(() => { if (index > 0) listen.current?.focus({ preventScroll: true }); }, [index]);
  if (!snapshot) return null;
  const { request, profile, state, locale, playing, ready, persisted } = snapshot;
  const host = document.getElementById(request.host);
  if (!host) return null;
  const language = locale === 'ru' ? 1 : 0;
  const text = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  const title = profile ? sounds.categories[profile.category].labels[language] : labels[request.mode as keyof typeof labels][language];
  const stages = profile ? sounds.practiceStages(profile.grade, profile.category) : [];
  const source: SourceState = playing ? 'playing' : ready || state.answered ? 'listened' : 'idle';
  const result: Result = state.complete ? undefined : state.answered ? 'correct' : snapshot.feedback === 'wrong' ? 'wrong' : undefined;
  const locked = source === 'idle';
  return createPortal(<div className="exercise learning-wrap" data-result={result} data-react-owned="true" data-i18n-managed="true">
    <ExerciseBar back={text('Артқа', 'Назад')} note={profile || request.mode === 'dance' ? text(`${request.grade}-сынып`, `Класс ${request.grade}`) : classContext(request.grade, locale)}
      index={state.index} total={state.total} onBack={() => navigator.navigate(profile || request.mode === 'dance' ? 'grade0SoundsMenu' : 'learningHubScreen')} />
    <ExerciseMain fitKey={[request.mode, profile?.stage, snapshot.round, snapshot.feedback, playing, state.complete, locale].join()}>
     <div className="exercise-lead">
      <ExerciseHead locale={locale} index={state.complete ? undefined : state.index} result={result} title={plainTitle(title)}
        sub={state.complete ? undefined : text('Тыңда да, дұрыс жауапты таңда.', 'Послушай и выбери правильный ответ.')} answer={snapshot.choices.find(choice => choice.value === snapshot.target)?.[locale]}
        retry={state.complete ? undefined : text('Дыбысты қайта тыңда да, басқа жауапты таңда.', 'Послушай ещё раз и выбери другой ответ.')} />
      <div className="exercise-tools" hidden={stages.length < 2 && request.mode !== 'numbers'}><div className="learning-stages" hidden={stages.length < 2}>
        {stages.map(stage => <button key={stage} type="button" aria-pressed={stage === profile?.stage} onClick={() => store.setStage(stage)}>{stageLabels[stage]?.[language] || stage}</button>)}
      </div>{request.mode === 'numbers' && <NumberDrawing locale={locale} />}</div>
      {state.complete ? <div className="exercise-card exercise-complete">
        <SoundSource ref={listen} restart className="learning-orbit-listen" label={text('Қайта бастау', 'Начать заново')} state="idle" onClick={store.restart} />
        <div className="learning-summary">
          {text(`Орындалды: ${state.total}. Әрекет саны: ${state.attempts}.`, `Выполнено: ${state.total}. Попыток: ${state.attempts}.`)}
          {!persisted && text(' Нәтиже осы экранда ғана көрсетіледі.', ' Результат доступен только на этом экране.')}
        </div>
      </div> : <ExerciseStage locale={locale} state={source}>
          <SoundSource ref={listen} className="learning-orbit-listen" label={text('🔊 Қайта тыңдау', '🔊 Слушать ещё раз')} state={source} disabled={playing} onClick={() => void store.listen()} />
          <p className="learning-feedback" data-tone={snapshot.feedback} role="status" aria-live="polite"><Verdict result={result}>{messages[snapshot.feedback][language]}</Verdict></p>
        </ExerciseStage>}
     </div>
     {!state.complete && <div className="exercise-choices">
        <AnswersLabel locale={locale} locked={locked} result={result} />
        <Answers key={snapshot.round} snapshot={snapshot} store={store} />
        {request.mode === 'rhythm' && <div className="learning-rhythm-samples">
          {snapshot.choices.map(choice => <button key={choice.value} type="button" className="btn btn-secondary"
            disabled={!ready || playing || state.answered} aria-label={text('Үлгіні тыңдау: ', 'Послушать образец: ') + choice[locale]} onClick={() => void store.compare(choice.value)}>🔊 {choice[locale]}</button>)}
        </div>}
     </div>}
    </ExerciseMain>
    {!state.complete && <ExerciseFoot locale={locale} result={result} locked={locked}>
      <ResultButton locale={locale} result={result} onNext={store.next} onRetry={() => void store.listen()} /></ExerciseFoot>}
  </div>, host);
}
