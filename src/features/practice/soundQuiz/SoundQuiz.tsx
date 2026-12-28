import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { AudioWindow } from '../audio/types';
import type { Locale } from '../learning/content';
import { create, shuffle, type LearningState } from '../learning/session';
import { useNavigator } from '../navigation/navigationContext';
import { AnswerMark, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, ResultButton, Verdict, type Result } from '../exercise/ExerciseFrame';
import { InstrumentAnswer } from '../exercise/InstrumentAnswer';
import { createClipPlayer } from './clips';
import './soundQuiz.css';

export interface QuizClip { id: string; answer: string; labels: [string, string]; src: string; image?: string; instrument?: boolean; fallback: string }
type Text = [kk: string, ru: string];
export interface QuizTexts {
  title: Text; icon: string; hint: Text; group: Text;
  first: Text; playing: Text; choose: Text; again: Text; done: Text;
}
type Status = 'first' | 'playing' | 'choose' | 'again' | 'correct' | 'error' | 'done';

const clock = (seconds: number) => `${Math.floor(Math.round(seconds) / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}`;
/** A stable decorative outline for a clip; it shows progress, not the real signal. */
function outline(seed: string) {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.codePointAt(0)!) >>> 0;
  return Array.from({ length: 44 }, (_, index) => {
    value = (value * 1103515245 + 12345) >>> 0;
    return Math.round(18 + 82 * (.45 + .55 * Math.abs(Math.sin(index / 5.5))) * ((value >>> 16) % 100) / 100);
  });
}
function Picture({ clip }: { clip: QuizClip }) {
  const [failed, setFailed] = useState(false);
  return <span className="sound-quiz-picture" aria-hidden="true">
    {clip.image && !failed ? <img src={clip.image} alt="" draggable={false} decoding="async" onError={() => setFailed(true)} /> : clip.fallback}</span>;
}

const sound = (name: 'playSuccess' | 'playError') => (window as Window & { playSuccess?(): void; playError?(): void })[name]?.();

/** Listen to the clip, choose a card (also while it plays), then confirm the answer. A mistake starts from a new listen. */
export function SoundQuiz({ clips, texts, locale, back, choices: choiceCount = clips.length, autoPlay = false, onProgress, children }: {
  clips: QuizClip[]; texts: QuizTexts; locale: Locale; back: string; choices?: number; autoPlay?: boolean;
  /** Saves the series; false means the result stays on this screen only. */
  onProgress?(state: LearningState): boolean; children?: ReactNode;
}) {
  const navigator = useNavigator(), text = (value: Text) => value[locale === 'ru' ? 1 : 0];
  const player = useMemo(() => createClipPlayer(window as AudioWindow), []);
  const session = useMemo(() => create(clips), [clips]);
  const [state, setState] = useState(session.state), [status, setStatus] = useState<Status>('first');
  const [selected, setSelected] = useState<string | null>(null), [wrong, setWrong] = useState<string | null>(null);
  const [position, setPosition] = useState({ seconds: 0, duration: 0 }), [persisted, setPersisted] = useState(true);
  const mounted = useRef(false), listen = useRef<HTMLButtonElement>(null), restart = useRef<HTMLButtonElement>(null);
  const target = session.current, open = status === 'playing' || status === 'choose';
  const cards = useMemo(() => target ? shuffle([target, ...shuffle(clips.filter(clip => clip !== target)).slice(0, choiceCount - 1)]) : [], [clips, target, choiceCount]);
  const bars = useMemo(() => outline(target?.src ?? ''), [target]);

  const play = useCallback(async () => {
    if (!session.current) return;
    setSelected(null); setWrong(null); setPosition({ seconds: 0, duration: 0 }); setStatus('playing');
    const result = await player.play(session.current.src, (seconds, duration) => { if (mounted.current) setPosition({ seconds, duration }); });
    if (!mounted.current || result === 'cancelled') return;
    if (result === 'ended') session.markHeard();
    setState(session.state); setStatus(result === 'ended' ? 'choose' : 'error');
  }, [player, session]);
  const silence = useCallback(() => {
    player.stop(); setStatus(current => current === 'playing' ? 'again' : current);
  }, [player]);
  useEffect(() => {
    mounted.current = true;
    if (autoPlay) void play();
    const hidden = () => { if (document.hidden) silence(); };
    document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', silence);
    return () => {
      mounted.current = false; player.stop();
      document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', silence);
    };
  }, [autoPlay, play, player, silence]);
  // Another language names the cards anew; an unfinished recording must be heard again.
  const heardLocale = useRef(locale);
  useEffect(() => { if (heardLocale.current !== locale) { heardLocale.current = locale; silence(); } }, [locale, silence]);
  useEffect(() => {
    if (state.complete) restart.current?.focus({ preventScroll: true });
    else if (state.index) listen.current?.focus({ preventScroll: true });
  }, [state.complete, state.index]);

  function begin() {
    setState(session.state); setSelected(null); setPosition({ seconds: 0, duration: 0 });
    setStatus(session.state.complete ? 'done' : 'first');
    if (autoPlay && session.current) void play();
  }
  function submit() {
    if (!open || !selected) return;
    session.markHeard();
    const verdict = session.answer(selected);
    if (!verdict.accepted) return;
    player.stop();
    setState(session.state);
    if (!verdict.correct) {
      setWrong(selected); setSelected(null); setPosition({ seconds: 0, duration: 0 }); setStatus('again');
      sound('playError');
      return;
    }
    if (onProgress) setPersisted(onProgress(session.state));
    setStatus('correct');
    sound('playSuccess');
  }
  const messages: Record<Status, Text> = {
    first: texts.first, playing: texts.playing, choose: texts.choose, again: texts.again, done: texts.done, correct: ['Дұрыс!', 'Верно!'],
    error: ['Дыбыс ойналмады. Қайта тыңдап көріңіз.', 'Не удалось воспроизвести звук. Попробуйте ещё раз.'],
  };
  const result: Result = status === 'correct' ? 'correct' : wrong ? 'wrong' : undefined, language = locale === 'ru' ? 'ru' : 'kk';
  const lit = position.duration ? Math.round(position.seconds / position.duration * bars.length) : 0;
  return <div className="exercise" data-result={result} data-react-owned="true" data-i18n-managed="true">
    <ExerciseBar back={text(['Артқа', 'Назад'])} onBack={() => navigator.navigate(back)} countClass="sound-quiz-progress" index={state.index} total={state.total} />
    <ExerciseMain className="sound-quiz" fitKey={[target?.id, status, state.complete, locale, Boolean(children)].join()}>
    <div className="exercise-lead">
    <ExerciseHead locale={language} index={state.complete ? undefined : state.index} result={result} title={text(texts.title)} sub={text(texts.hint)} subClass="sound-quiz-hint"
      answer={target && text(target.labels)} retry={state.complete ? undefined : text(['Дыбысты қайта тыңда да, басқа жауапты таңда.', 'Послушай ещё раз и выбери другой ответ.'])} />
    {children && <div className="exercise-tools">{children}</div>}
    {state.complete ? <div className="sound-quiz-done"><div aria-hidden="true">🎉</div>
      <h3>{text(['Аяқталды', 'Завершено'])}: {state.total} / {state.total}</h3>
      <p>{text(['Әрекет саны', 'Попыток'])}: {state.attempts}{!persisted && text(['. Нәтиже осы экранда ғана көрсетіледі.', '. Результат доступен только на этом экране.'])}</p>
      <button ref={restart} type="button" className="btn btn-success" onClick={() => { session.restart(); begin(); }}>{text(['Қайта бастау', 'Начать заново'])}</button>
    </div> :
      <div className={`sound-quiz-player${status === 'playing' ? ' is-playing' : ''}`}>
        <button ref={listen} type="button" className="sound-quiz-listen" data-no-ru-voiceover="" disabled={status === 'correct'}
          aria-label={text(['Тыңдау / қайталау', 'Слушать / повторить'])} onClick={() => void play()}><span aria-hidden="true">▶</span></button>
        <div className="sound-quiz-wave" aria-hidden="true">{bars.map((height, index) => <span key={index} className={index < lit ? 'is-played' : undefined}
          style={{ '--h': `${height}%`, '--i': index % 7 } as CSSProperties} />)}</div>
        <span className="sound-quiz-time">{clock(position.seconds)}</span>
      </div>}
    <p className="sound-quiz-feedback" role="status"><Verdict result={result}>{result === 'wrong' && text(['Қате. ', 'Ошибка. '])}{text(messages[status])}</Verdict></p>
    </div>
    {!state.complete && <div className="exercise-choices">
      <div className="sound-quiz-cards" role="group" aria-label={text(texts.group)}>{cards.map(clip => <button key={clip.id} type="button" data-answer={clip.id} data-no-ru-voiceover=""
        className={`sound-quiz-card${clip.instrument ? ' instrument-card' : ''}${status === 'correct' && clip.id === selected ? ' is-correct' : ''}${wrong === clip.id ? ' is-wrong' : ''}`}
        disabled={!open} aria-pressed={selected === clip.id} onClick={() => setSelected(clip.id)}>
        {clip.instrument ? <InstrumentAnswer id={clip.id} name={text(clip.labels)} fallback={clip.fallback} />
          : <><Picture clip={clip} /><span className="sound-quiz-name">{text(clip.labels)}</span></>}
        <AnswerMark tone={status === 'correct' && clip.id === selected ? 'correct' : wrong === clip.id ? 'wrong' : undefined} /></button>)}</div>
    </div>}
    </ExerciseMain>
    {!state.complete && <ExerciseFoot locale={language} result={result} locked={!open && !result}>
      {result ? <ResultButton locale={language} result={result} onNext={() => { if (session.next()) begin(); }} onRetry={() => void play()} /> :
      <button type="button" className="btn exercise-next sound-quiz-submit" disabled={!open || !selected} onClick={submit}>{text(['Жауап беру', 'Ответить'])} ➜</button>}
    </ExerciseFoot>}
  </div>;
}
