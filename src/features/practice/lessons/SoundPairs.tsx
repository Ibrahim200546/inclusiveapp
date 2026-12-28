import { useCallback, useEffect, useState } from 'react';
import { recordingPath } from '../articulation/content';
import { AnswerMark, AnswersLabel, ExerciseFoot, ResultButton, SoundSource, Verdict, type Result, type Tone } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import type { Locale } from '../learning/content';
import { LessonScreen } from './LessonScreen';
import { effects } from './effects';
import { localized } from './localized';
import { pairGroups, quizRounds, soundHints, soundKind, soundPairs, vowelPairs } from './closeSounds';
import { useRecording } from './useRecording';

/** `asking` plays the sound to recognise, `playing` a sample. */
type Status = 'asking' | 'playing' | 'choose' | 'correct' | 'wrong' | 'error' | 'stopped';
const statuses: Record<Status, [string, string]> = {
  asking: ['Тыңдаңыз…', 'Слушайте…'], playing: ['Тыңдаңыз…', 'Слушайте…'], choose: ['Тыңда да, дұрыс картаны бас', 'Послушай и нажми на нужную карточку'],
  correct: ['✓ Дұрыс!', '✓ Правильно!'], wrong: ['Қате', 'Ошибка'],
  error: ['Дыбыс жүктелмеді. Қайта тыңдап көріңіз.', 'Звук не загрузился. Попробуйте ещё раз.'],
  stopped: ['Ойнату тоқтатылды. Қайта тыңдауға болады.', 'Воспроизведение остановлено. Можно послушать снова.'],
};

/** «Дыбыс ажырату»: compare two close sounds, then recognise them four times. */
export function SoundPairs({ locale }: { locale: Locale }) {
  const text = localized(locale), { play, stop } = useRecording(), language = locale === 'ru' ? 1 : 0;
  const [level, setLevel] = useState(0);
  const [quiz, setQuiz] = useState({ stars: 0, target: 0, heard: false, answered: false });
  const [status, setStatus] = useState<Status>('asking'), [picked, setPicked] = useState<string>();
  const letters = soundPairs[level], vowel = level < vowelPairs;

  const ask = useCallback(async (letter: string) => {
    setStatus('asking'); setPicked(undefined);
    const result = await play(recordingPath(letter));
    if (result === 'cancelled') return;
    if (result === 'ended') setQuiz(value => ({ ...value, heard: true }));
    setStatus(result === 'ended' ? 'choose' : result === 'error' ? 'error' : 'stopped');
  }, [play]);
  const round = useCallback((stars: number, pair: [string, string]) => {
    const target = Math.floor(Math.random() * 2);
    setQuiz({ stars, target, heard: false, answered: false });
    void ask(pair[target]);
  }, [ask]);
  const open = useCallback((index: number) => {
    stop(); setLevel(index); round(0, soundPairs[index]);
  }, [round, stop]);
  // The first question starts with the screen.
  useEffect(() => { open(0); }, [open]);

  const locked = quiz.answered || !(quiz.heard || status === 'asking');
  async function sample(letter: string) {
    if (quiz.answered) return;
    setStatus('playing'); setPicked(undefined);
    const result = await play(recordingPath(letter));
    if (result !== 'cancelled') setStatus(result === 'error' ? 'error' : quiz.heard ? 'choose' : 'stopped');
  }
  function answer(letter: string) {
    if (locked) return;
    stop(); setPicked(letter);
    if (letter !== letters[quiz.target]) { setQuiz({ ...quiz, heard: true }); setStatus('wrong'); effects().playError?.(); return; }
    effects().playSuccess?.();
    setQuiz({ ...quiz, stars: quiz.stars + 1, heard: true, answered: true }); setStatus('correct');
  }
  const result: Result = quiz.answered ? 'correct' : status === 'wrong' ? 'wrong' : undefined, asking = status === 'asking';
  const source = asking ? 'playing' : quiz.heard ? 'listened' : 'idle';
  return <LessonScreen title={text('Қай дыбыс естілді?', 'Какой звук прозвучал?')} note={text('Дыбыс ажырату', 'Различение звуков')} locale={locale} className="sound-pairs"
    index={quiz.answered ? quiz.stars - 1 : quiz.stars} total={quizRounds} result={result} fitKey={String(level)} answer={letters[quiz.target].toUpperCase()}
    retry={text('Дыбысты қайта тыңда да, басқа жауапты таңда.', 'Послушай ещё раз и выбери другой ответ.')}
    lead={<>
      <div className="sound-pairs-current">
        <button type="button" className="btn btn-secondary" aria-label={text('Алдыңғы жұп', 'Предыдущая пара')} disabled={level === 0} onClick={() => open(level - 1)}>‹</button>
        <strong lang="kk">{letters.join(' — ').toUpperCase()}</strong>
        <button type="button" className="btn btn-secondary" aria-label={text('Келесі жұп', 'Следующая пара')} disabled={level === soundPairs.length - 1} onClick={() => open(level + 1)}>›</button>
        <div className="exercise-tools"><details key={level}><summary>{text('Барлық жұп', 'Все пары')}</summary><div className="exercise-sheet">
          {pairGroups.map(group => <div key={group.from}><h3>{group.labels[language]}</h3><div className="sound-pairs-menu learning-stages">
            {soundPairs.slice(group.from, group.to).map((pair, offset) => <button key={pair.join()} type="button" lang="kk" aria-pressed={group.from + offset === level}
              onClick={() => open(group.from + offset)}>{pair.join('–').toUpperCase()}</button>)}</div></div>)}
        </div></details></div>
      </div>
      <div className="sound-pairs-stage">
        <div className="exercise-card">
          <SoundSource className="sound-pairs-listen" label={text('Тыңдау / қайталау', 'Слушать / повторить')} state={source} disabled={asking || status === 'playing' || quiz.answered}
            onClick={() => void ask(letters[quiz.target])} />
          <p className="learning-feedback" data-tone={status === 'error' ? 'error' : undefined} role="status"><Verdict result={result}>{text(...statuses[status])}</Verdict></p>
        </div>
        <div className="exercise-card sound-pairs-samples"><p>{text('Дыбыстарды салыстыр', 'Сравни звуки')}</p>{letters.map(letter => {
          const kind = soundKind(letter, vowel);
          return <button key={letter} type="button" className="sound-pairs-card" data-kind={kind} disabled={quiz.answered} onClick={() => void sample(letter)}
            aria-label={`${text('Тыңдау', 'Слушать')}: ${letter.toUpperCase()}. ${soundHints[kind][language]}`}>
            <b lang="kk">{letter.toUpperCase()}</b><span>{soundHints[kind][language]}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11 5 6.5 9H3v6h3.5l4.5 4z" /><path d="M15 9a4.2 4.2 0 0 1 0 6" /></svg>
          </button>;
        })}</div>
      </div></>}
    foot={<ExerciseFoot locale={locale} result={result} locked={locked && !result}>
      <ResultButton locale={locale} result={result} onNext={() => { if (quiz.stars < quizRounds) round(quiz.stars, letters); else open((level + 1) % soundPairs.length); }}
        onRetry={() => void ask(letters[quiz.target])} /></ExerciseFoot>}>
    <AnswersLabel locale={locale} locked={locked && !result} result={result} />
    <div className="exercise-answers" style={answerColumns(2)}>{letters.map(letter => {
      const tone: Tone = picked !== letter ? undefined : result;
      return <button key={letter} type="button" className="exercise-answer" data-plain="" data-short="" data-answer={letter} data-tone={tone} lang="kk"
        disabled={locked} onClick={() => answer(letter)}>{letter.toUpperCase()}<AnswerMark tone={tone} /></button>;
    })}</div>
  </LessonScreen>;
}
