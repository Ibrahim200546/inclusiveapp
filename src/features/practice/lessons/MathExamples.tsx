import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnswerMark, AnswersLabel, ExerciseFoot, ResultButton, type Result } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import { shuffle } from '../learning/session';
import type { Locale } from '../learning/content';
import { LessonScreen } from './LessonScreen';
import { effects } from './effects';
import { localized } from './localized';
import { mathExamples, tryAgain } from './mathTasks';

const cards = (index: number) => shuffle([mathExamples[index].answer, ...mathExamples[index].wrong]);
interface Drag { value: number; x: number; y: number; width: number; height: number }

/** «Математика мысалдары»: drag or press the card with the right answer. */
export function MathExamples({ locale }: { locale: Locale }) {
  const text = localized(locale), total = mathExamples.length;
  const [round, setRound] = useState(() => ({ index: 0, cards: cards(0), mistakes: 0, solved: false, picked: undefined as number | undefined }));
  const [score, setScore] = useState(0), [drag, setDrag] = useState<Drag | null>(null), [over, setOver] = useState(false);
  const slot = useRef<HTMLSpanElement>(null), release = useRef<(() => void) | null>(null), suppressClick = useRef(false);
  useEffect(() => () => release.current?.(), []);
  const done = round.index === total, example = mathExamples[round.index];
  function open(index: number) { setRound({ index, cards: index < total ? cards(index) : [], mistakes: 0, solved: false, picked: undefined }); }
  function restart() { setScore(0); open(0); }
  function check(value: number) {
    if (done || round.solved) return;
    if (value !== example.answer) { effects().playError?.(); setRound({ ...round, mistakes: round.mistakes + 1, picked: value }); return; }
    effects().playSuccess?.();
    if (!round.mistakes) setScore(score + 1);
    setRound({ ...round, solved: true, picked: value });
  }
  function insideSlot(event: PointerEvent) {
    const box = slot.current?.getBoundingClientRect(), gap = 24;
    return Boolean(box) && event.clientX > box!.left - gap && event.clientX < box!.right + gap && event.clientY > box!.top - gap && event.clientY < box!.bottom + gap;
  }
  function startDrag(event: ReactPointerEvent<HTMLButtonElement>, value: number) {
    if (round.solved || event.button) return;
    release.current?.();
    const box = event.currentTarget.getBoundingClientRect(), startX = event.clientX, startY = event.clientY;
    let moved = false;
    suppressClick.current = false;
    const move = (current: PointerEvent) => {
      if (!moved && Math.hypot(current.clientX - startX, current.clientY - startY) <= 6) return;
      moved = true;
      setDrag({ value, x: box.left + current.clientX - startX, y: box.top + current.clientY - startY, width: box.width, height: box.height });
      setOver(insideSlot(current));
    };
    const up = (current: PointerEvent) => {
      release.current?.();
      if (!moved) return;
      suppressClick.current = true;
      if (current.type === 'pointerup' && insideSlot(current)) check(value);
    };
    release.current = () => {
      release.current = null; setDrag(null); setOver(false);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  const note = text('Математика мысалдары', 'Математические примеры');
  const stats = <p className="lesson-stats">⭐ {text('Ұпай', 'Очки')}: {score}</p>;
  if (done) return <LessonScreen title={text('Тамаша жұмыс!', 'Отличная работа!')} note={note} locale={locale} className="math-examples" fitKey="done"
    lead={<p className="lesson-done">{text('Бірден дұрыс жауап', 'Верно с первого раза')}: {score} / {total}</p>}
    foot={<ExerciseFoot locale={locale} tip={text('Барлық мысал шығарылды.', 'Все примеры решены.')}>
      <button type="button" className="btn exercise-next" onClick={restart}>{text('Қайтадан бастау', 'Начать заново')}</button></ExerciseFoot>} />;
  const result: Result = round.solved ? 'correct' : round.picked === undefined ? undefined : 'wrong';
  const retry = text(...tryAgain[Math.max(0, round.mistakes - 1) % tryAgain.length]);
  return <LessonScreen title={text('Дұрыс жауапты тап!', 'Найди правильный ответ!')} sub={text('Карточканы бос орынға сүйре немесе оны бас.', 'Перетащи карточку в окошко или нажми на неё.')}
    note={note} locale={locale} className="math-examples" index={round.index} total={total} result={result} fitKey={String(round.index)}
    answer={`${example.task} = ${example.answer}`} retry={retry}
    lead={<><p className="exercise-card math-equation"><span>{example.task} = </span><span ref={slot} key={round.mistakes}
      className={`math-slot${over ? ' is-over' : ''}${round.solved ? ' is-correct' : ''}`}>{round.solved ? example.answer : ''}</span></p>
      {stats}<p className="exercise-sr-only" role="status">{result === 'correct' ? text('Дұрыс!', 'Верно!') : result === 'wrong' ? retry : ''}</p></>}
    foot={<ExerciseFoot locale={locale} result={result} tip={result === 'wrong' ? retry : text('Асықпай сана.', 'Считай не спеша.')}>
      <ResultButton locale={locale} result={round.solved ? result : undefined} onNext={() => open(round.index + 1)} /></ExerciseFoot>}>
    <AnswersLabel locale={locale} locked={false} result={result} />
    <div className="exercise-answers math-cards" style={answerColumns(round.cards.length)} role="group" aria-label={text('Карталар', 'Карточки')}>{round.cards.map(value => {
      const tone = round.picked !== value ? undefined : round.solved ? 'correct' : 'wrong';
      return <button key={value} type="button" className={`exercise-answer math-card${drag?.value === value ? ' is-taken' : ''}`} data-plain="" data-short="" data-tone={tone}
        disabled={round.solved} data-value={value} onPointerDown={event => startDrag(event, value)}
        onClick={() => { if (suppressClick.current) suppressClick.current = false; else check(value); }}>{value}<AnswerMark tone={tone} /></button>;
    })}</div>
    {drag && createPortal(<span className="math-ghost" data-react-owned="true" data-i18n-managed="true" aria-hidden="true" style={{ left: drag.x, top: drag.y, width: drag.width, height: drag.height }}>{drag.value}</span>, document.body)}
  </LessonScreen>;
}
