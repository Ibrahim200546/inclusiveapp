import { useLayoutEffect, useRef, useState, type DragEvent } from 'react';
import { sentenceCard } from '../cards/content';
import type { SentenceSnapshot, SentenceStore } from '../cards/sentenceStore';
import { playPracticeClick } from '../runtime/bridge';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain } from '../exercise/ExerciseFrame';
import { useNavigator } from '../navigation/navigationContext';

export function SentenceBuilder({ snapshot, store }: { snapshot: SentenceSnapshot; store: SentenceStore }) {
  const navigator = useNavigator(), root = useRef<HTMLDivElement>(null), focusCard = useRef<number | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  const { locale, available, sentence, status } = snapshot;
  const text = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  useLayoutEffect(() => {
    if (focusCard.current === null) return;
    root.current?.querySelector<HTMLButtonElement>(`#sb-card-${focusCard.current}`)?.focus({ preventScroll: true });
    focusCard.current = null;
  }, [available, sentence]);
  /** A press already has its sound; only a dropped card needs one here. */
  function move(id: number, toSentence: boolean, dropped = false) {
    focusCard.current = id;
    if (!store.move(id, toSentence)) focusCard.current = null; else if (dropped) playPracticeClick();
    setDragged(null);
  }
  function drop(event: DragEvent, toSentence: boolean) {
    event.preventDefault();
    const match = /^sb-card-(\d+)$/.exec(event.dataTransfer.getData('text/plain'));
    if (match) move(Number(match[1]), toSentence, true);
    setDragged(null);
  }
  function card(id: number, inserted: boolean) {
    const item = sentenceCard(id)!;
    return <button key={id} type="button" id={`sb-card-${id}`} draggable
      className={`sb-card${inserted ? ' sb-card-inserted' : ''}${dragged === id ? ' card-dragging' : ''}`}
      aria-label={`${inserted ? text('Алып тастау', 'Убрать') : text('Қосу', 'Добавить')}: ${item[locale]}`}
      onClick={() => move(id, !inserted)}
      onDragStart={event => { event.dataTransfer.setData('text/plain', `sb-card-${id}`); event.dataTransfer.effectAllowed = 'move'; setDragged(id); }}
      onDragEnd={() => setDragged(null)}>
      <span className="sb-card-emoji" aria-hidden="true">{item.emoji}</span><span className="sb-card-text">{item[locale]}</span>
    </button>;
  }
  const title = text('Сөйлем құрастыру', 'Составление предложения');
  return <div ref={root} className="exercise card-exercise sentence-builder" data-react-owned="true" data-i18n-managed="true" data-card-audio="true">
    <ExerciseBar back={text('Артқа', 'Назад')} onBack={() => navigator.navigate('sentenceModuleScreen')} />
    <ExerciseMain fitKey={[sentence.length, status, locale].join()}>
      <div className="exercise-lead">
        <ExerciseHead locale={locale} title={title} sub={text('Карталарды сөйлем алаңына сүйре немесе бас.', 'Перетащи карточки в поле предложения или нажми на них.')} />
        <div className="exercise-card sb-sentence-panel">
          <p id="sbSentenceLabel" className="exercise-answers-label">{text('Сөйлем алаңы', 'Поле предложения')}</p>
          <div id="sbSentenceArea" role="group" aria-labelledby="sbSentenceLabel" onDrop={event => drop(event, true)} onDragOver={event => event.preventDefault()}>
            {sentence.map(id => card(id, true))}
          </div>
          <p id="sbPlaybackStatus" className="learning-feedback" data-tone={status === 'audioError' ? 'error' : undefined} role="status">{status === 'playing' ? text('Тыңдаңыз…', 'Слушайте…') : status === 'audioError' ? text('Дыбыс жүктелмеді. Қайталап көріңіз.', 'Звук не загрузился. Попробуйте ещё раз.') : ''}</p>
        </div>
      </div>
      <div className="exercise-choices">
        <p id="sbAvailableLabel" className="exercise-answers-label">{text('Карталар', 'Карточки')}</p>
        <div id="sbAvailableCards" role="group" aria-labelledby="sbAvailableLabel" onDrop={event => drop(event, false)} onDragOver={event => event.preventDefault()}>
          {available.map(id => card(id, false))}
        </div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={locale} tip={sentence.length ? text('Сөзді басса, ол орнына қайтады.', 'Нажми на слово в предложении, и оно вернётся.') : text('Бірінші сөзді таңда.', 'Выбери первое слово.')}>
      <button type="button" id="sbReset" className="btn btn-secondary" onClick={() => { store.reset(); setDragged(null); }}>{text('Тазарту', 'Очистить')}</button>
      <button type="button" id="sbPlay" className="btn exercise-next" disabled={!sentence.length}
        onClick={() => { if (status === 'playing') store.stop(); else void store.play(); }}>{status === 'playing' ? text('Тоқтату', 'Остановить') : text('Тыңдау', 'Послушать')}</button>
    </ExerciseFoot>
  </div>;
}
