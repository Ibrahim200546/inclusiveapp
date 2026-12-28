import { useEffect, useRef, useState } from 'react';
import { AnswerMark, AnswersLabel, ExerciseFoot, ResultButton, type Result } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import { shuffle } from '../learning/session';
import type { Locale } from '../learning/content';
import { LessonScreen } from './LessonScreen';
import { effects } from './effects';
import { localized } from './localized';
import { sentences, signs, type Sign } from './sentenceSigns';

const begin = () => ({ tasks: shuffle(sentences), index: 0, score: 0, tried: [] as Sign[], picked: undefined as Sign | undefined });

/** «Тыныс белгілерін тап!»: choose the mark that ends the sentence. */
export function Punctuation({ locale }: { locale: Locale }) {
  const [state, setState] = useState(begin), text = localized(locale);
  const sentence = useRef<HTMLParagraphElement>(null);
  const { tasks, index, score, tried, picked } = state, done = index === tasks.length;
  const result: Result = !picked ? undefined : tasks[index][1] === picked ? 'correct' : 'wrong', answered = result === 'correct';
  useEffect(() => { if (index) sentence.current?.focus({ preventScroll: true }); }, [index]);
  function choose(sign: Sign) {
    if (done || answered || tried.includes(sign)) return;
    if (tasks[index][1] !== sign) { effects().playError?.(); setState({ ...state, picked: sign, tried: [...tried, sign] }); return; }
    effects().playSuccess?.();
    setState({ ...state, picked: sign, score: score + Number(!tried.length) });
  }
  const stats = <p className="lesson-stats" role="status">{text('Бірінші әрекетте', 'С первой попытки')}: {score} / {tasks.length}</p>;
  const note = text('Тыныс белгілері', 'Знаки препинания');
  if (done) return <LessonScreen title={text('Жарайсың!', 'Молодец!')} note={note} locale={locale} className="punctuation" fitKey="done" lead={stats}
    foot={<ExerciseFoot locale={locale} tip={text('Барлық сөйлем аяқталды.', 'Все предложения пройдены.')}>
      <button type="button" className="btn exercise-next" onClick={() => setState(begin())}>{text('Қайта ойнау', 'Сыграть ещё раз')}</button></ExerciseFoot>} />;
  const right = signs.find(({ sign }) => sign === tasks[index][1])!;
  return <LessonScreen title={text('Тыныс белгісін тап!', 'Найди знак препинания!')} sub={text('Сөйлемді оқы да, соңына тиісті белгіні таңда.', 'Прочитай предложение и выбери знак в конце.')}
    note={note} locale={locale} className="punctuation" index={index} total={tasks.length} result={result} fitKey={String(index)}
    answer={text(...right.labels).toLowerCase()} retry={text('Сөйлемді дауыстап оқып, басқа белгіні таңда.', 'Прочитай предложение вслух и выбери другой знак.')}
    lead={<>
      <p className="exercise-card lesson-sentence"><span ref={sentence} className="punctuation-sentence" lang="kk" tabIndex={-1}>{tasks[index][0]}{answered && tasks[index][1]}</span>
        {!answered && <span className="lesson-gap" aria-hidden="true" />}</p>{stats}</>}
    foot={<ExerciseFoot locale={locale} result={result} tip={result === 'wrong' ? text('Қалған белгілердің бірін таңда.', 'Выбери один из оставшихся знаков.') : text('Дауысың қалай өзгеретінін тыңда.', 'Прислушайся, как меняется голос.')}>
      <ResultButton locale={locale} result={answered ? result : undefined} onNext={() => setState({ ...state, index: index + 1, tried: [], picked: undefined })} /></ExerciseFoot>}>
    <AnswersLabel locale={locale} locked={false} result={result} />
    <div className="exercise-answers" style={answerColumns(signs.length)}>{signs.map(({ sign, labels }) => {
      const tone = answered && picked === sign ? 'correct' : tried.includes(sign) ? 'wrong' : undefined;
      return <button key={sign} type="button" className="exercise-answer punctuation-choice" data-sign={sign} data-tone={tone} disabled={answered || tried.includes(sign)} onClick={() => choose(sign)}>
        <span className="exercise-picture lesson-symbol" aria-hidden="true">{sign}</span><span className="exercise-caption">{text(...labels)}</span><AnswerMark tone={tone} /></button>;
    })}</div>
  </LessonScreen>;
}
