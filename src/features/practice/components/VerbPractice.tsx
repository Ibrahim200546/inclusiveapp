import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { findVerbCard, pagePictograms, rounds, sheets, verbCards, type Pictogram, type VerbCard } from '../verbs/content';
import { canPlace, type VerbSnapshot, type VerbStore } from '../verbs/store';
import { AnswerMark, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, Verdict, type Result } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import { playPracticeClick } from '../runtime/bridge';
import '../verbs/verbs.css';

function VerbArt({ item, className }: { item: Pictogram | VerbCard; className: string }) {
  if ('src' in item) return <span className={className}><img className="verb-direct-image" src={item.src} alt="" draggable={false} /></span>;
  const sheet = sheets[item.sheet];
  return <span className={className}><span className="verb-sheet-crop" style={{ aspectRatio: `${item.w} / ${item.h}` }}>
    <img src={sheet.src} alt="" draggable={false} style={{ width: `${sheet.width / item.w * 100}%`, height: `${sheet.height / item.h * 100}%`, left: `${-item.x / item.w * 100}%`, top: `${-item.y / item.h * 100}%` }} />
  </span></span>;
}

function VerbScreen({ store, snapshot }: { store: VerbStore; snapshot: VerbSnapshot }) {
  const navigator = useNavigator(), root = useRef<HTMLDivElement>(null), tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusSlot = useRef<number | null>(null);
  const [dragging, setDragging] = useState<string | null>(null), [hovered, setHovered] = useState<number | null>(null);
  const { locale, page, pane, playing, activeCard, roundStatus, roundIndex, slots, selected } = snapshot;
  const text = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  const locked = !canPlace(roundStatus);
  const items = pagePictograms(page), activeLabel = items.find(item => item.id === activeCard)?.label[locale] ?? '';
  const prompt = roundIndex === null ? '' : rounds[roundIndex].prompt[locale];
  const buttonStatus = {
    hint: text('Пиктограмманы басып, оның атауын тыңдаңыз.', 'Нажмите на пиктограмму и послушайте её название.'),
    card: `${activeLabel} — ${text('тыңдалып жатыр.', 'идёт прослушивание.')}`,
    page: text('Беттегі пиктограммалар кезекпен оқылып жатыр.', 'Пиктограммы на странице читаются по очереди.'),
    pageChanged: text(`${page + 1}-бет ашылды. Пиктограмманы таңдаңыз.`, `Открыта ${page + 1}-я страница. Выберите пиктограмму.`),
    finished: text('Пиктограмманы басып, оның атауын тыңдаңыз.', 'Нажмите на пиктограмму и послушайте её название.'),
    audioError: text('Дыбыс жүктелмеді. Қайталап көріңіз.', 'Звук не загрузился. Попробуйте ещё раз.'),
    interrupted: text('Тыңдау тоқтатылды. Қайта тыңдауға болады.', 'Прослушивание остановлено. Можно повторить.'),
  }[snapshot.buttonsStatus];
  const roundMessage = {
    idle: text('Алдымен сөйлемді тыңдаңыз.', 'Сначала послушайте предложение.'),
    listening: `${text('Тыңдаңыз:', 'Слушайте:')} ${prompt}`,
    ready: text('Енді карточкаларды дұрыс ретпен қойыңыз.', 'Теперь поставьте карточки в правильном порядке.'),
    wrong: text('Қате', 'Ошибка'),
    correct: text('Дұрыс! Керемет орналастырдыңыз.', 'Правильно! Отлично расположили.'),
    audioError: text('Дыбыс жүктелмеді. Қайталап көріңіз.', 'Звук не загрузился. Попробуйте ещё раз.'),
    interrupted: text('Үлгіні қайта тыңдаңыз.', 'Послушайте образец ещё раз.'),
  }[roundStatus];
  // The end of the sentence must not drop a card that is being dragged.
  useEffect(() => { setDragging(null); setHovered(null); }, [locale, pane, locked, snapshot.grade, snapshot.learner]);
  useEffect(() => {
    const clear = () => { setDragging(null); setHovered(null); };
    const hidden = () => { if (document.hidden) clear(); };
    window.addEventListener('pagehide', clear); document.addEventListener('visibilitychange', hidden);
    return () => { window.removeEventListener('pagehide', clear); document.removeEventListener('visibilitychange', hidden); };
  }, []);
  useLayoutEffect(() => {
    if (focusSlot.current === null) return;
    if (canPlace(roundStatus)) root.current?.querySelector<HTMLButtonElement>(`[data-slot-index="${focusSlot.current}"]`)?.focus({ preventScroll: true });
    if (roundStatus === 'wrong' || roundStatus === 'correct') root.current?.querySelector<HTMLButtonElement>('#g2VerbStartDragBtn')?.focus({ preventScroll: true });
    focusSlot.current = null;
  }, [slots, roundStatus]);
  /** A press already has its sound; only a dropped card needs one here. */
  function place(id: string, index: number, dropped = false) {
    focusSlot.current = index;
    if (!store.place(id, index)) focusSlot.current = null; else if (dropped) playPracticeClick();
    setDragging(null); setHovered(null);
  }
  function changeTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = ['ArrowRight', 'ArrowLeft'].includes(event.key) ? 1 - index : event.key === 'Home' ? 0 : event.key === 'End' ? 1 : null;
    if (next === null) return;
    event.preventDefault(); store.switchPane(next ? 'drag' : 'buttons'); tabs.current[next]?.focus();
  }
  const arranging = pane === 'drag', result: Result = arranging && (roundStatus === 'correct' || roundStatus === 'wrong') ? roundStatus : undefined;
  const listening = text('Тоқтату', 'Остановить');
  return <div ref={root} className="exercise verb-exercise" data-result={result} data-react-owned="true" data-i18n-managed="true" data-card-audio="true">
    <ExerciseBar back={text('Артқа', 'Назад')} note={text('1-деңгей', '1 уровень')} onBack={() => navigator.navigate('sentenceModuleScreen')}
      index={arranging ? roundIndex ?? 0 : page} total={arranging ? rounds.length : 2} countId={arranging ? 'g2VerbRoundBadge' : 'g2VerbPageBadge'} />
    <ExerciseMain fitKey={[pane, page, locale, roundStatus, snapshot.buttonsStatus, activeCard, slots].join()}>
      <div className="exercise-lead">
        <ExerciseHead locale={locale} index={result && (roundIndex ?? 0)} result={result} title={text('Етістік', 'Глагол')} answer={prompt} retry={result && text('Сөйлемді қайта тыңдап, карточкаларды басқаша қой.', 'Послушай предложение ещё раз и поставь карточки иначе.')} />
        <div className="learning-stages verb-task-switcher" role="tablist" aria-label={text('Тапсырмалар', 'Задания')}>
          {(['buttons', 'drag'] as const).map((value, index) => <button key={value} type="button" role="tab"
            id={index ? 'g2VerbTabDrag' : 'g2VerbTabButtons'} ref={button => { tabs.current[index] = button; }}
            aria-selected={pane === value} tabIndex={pane === value ? 0 : -1}
            aria-controls={index ? 'g2VerbPaneDrag' : 'g2VerbPaneButtons'} onKeyDown={event => changeTab(event, index)}
            onClick={() => store.switchPane(value)}>{text(`${index + 1}-тапсырма`, `${index + 1}-задание`)}</button>)}
        </div>
        {arranging ? <p id="g2VerbDragStatus" role="status" className="learning-feedback" data-tone={roundStatus === 'audioError' ? 'error' : undefined}><Verdict result={result}>{roundMessage}</Verdict></p>
          : <p id="g2VerbButtonsStatus" role="status" className="learning-feedback" data-tone={snapshot.buttonsStatus === 'audioError' ? 'error' : undefined}>{buttonStatus}</p>}
      </div>
      <div id="g2VerbPaneButtons" className="exercise-choices" role="tabpanel" aria-labelledby="g2VerbTabButtons" hidden={arranging}>
        <div id="g2VerbButtonGrid" className="exercise-answers verb-card-grid" style={answerColumns(items.length)}>{items.map(item => <button key={item.id} type="button" data-verb-card-id={item.id}
          className={`exercise-answer verb-picto-card${activeCard === item.id ? ' speaking' : ''}`} aria-label={item.label[locale]} onClick={() => void store.playCards(item.id)}>
          <VerbArt item={item} className="verb-frame" /><span className="exercise-caption">{item.label[locale]}</span>
        </button>)}</div>
      </div>
      <div id="g2VerbPaneDrag" className="exercise-choices" role="tabpanel" aria-labelledby="g2VerbTabDrag" hidden={!arranging}>
        <div id="g2VerbDropGrid" className="verb-drop-grid">{slots.map((id, index) => {
          const item = id ? findVerbCard(id)! : null;
          const label = text(`${index + 1}-сөз`, `${index + 1}-е слово`);
          return <button type="button" key={index} data-slot-index={index} disabled={locked} data-tone={result === 'correct' ? result : undefined}
            className={`verb-drop-slot${hovered === index && !locked ? ' hovered' : ''}${item ? ' is-filled' : ''}`}
            aria-label={item ? `${label}: ${item.label[locale]}. ${locked ? text('Дайын', 'Готово') : text('Алып тастау', 'Убрать')}` : label}
            onClick={() => {
              if (item) store.remove(index);
              else if (selected) place(selected, index);
            }}
            onDragOver={event => { if (!locked) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; setHovered(index); } }}
            onDragLeave={() => setHovered(null)} onDrop={event => {
              event.preventDefault(); const value = event.dataTransfer.getData('text/plain');
              if (value.startsWith('verb:')) place(value.slice(5), index, true); else { setDragging(null); setHovered(null); }
            }}>
            {item ? <span className="verb-drop-card" data-verb-placed-id={item.id}><VerbArt item={item} className="verb-frame" /><span className="exercise-caption">{item.label[locale]}</span></span>
              : <span className="verb-slot-placeholder">{label}</span>}
            <AnswerMark tone={result === 'correct' ? result : undefined} />
          </button>;
        })}</div>
        <div id="g2VerbBankGrid" className="verb-bank-grid">{verbCards.filter(item => !slots.includes(item.id)).map(item => <button key={item.id} type="button"
          data-verb-bank-id={item.id} aria-label={item.label[locale]} aria-pressed={selected === item.id} disabled={locked} draggable={!locked}
          className={`verb-bank-card${dragging === item.id ? ' dragging' : ''}`} onClick={() => store.select(item.id)}
          onDragStart={event => { event.dataTransfer.setData('text/plain', `verb:${item.id}`); event.dataTransfer.effectAllowed = 'move'; setDragging(item.id); }}
          onDragEnd={() => { setDragging(null); setHovered(null); }}>
          <VerbArt item={item} className="verb-frame" /><span className="exercise-caption">{item.label[locale]}</span>
        </button>)}</div>
      </div>
    </ExerciseMain>
    {arranging ? <ExerciseFoot locale={locale} result={result} locked={locked && !result} tip={locked ? undefined : text('Карточканы таңда, сосын орнын бас.', 'Выбери карточку, затем нажми на её место.')}>
      <button id="g2VerbStartDragBtn" className="btn exercise-next" type="button" onClick={() => { if (playing) store.stop(); else void store.startRound(); }}>
        {playing ? listening : result === 'correct' ? text('Келесі', 'Дальше') : result === 'wrong' ? text('Қайталап көр', 'Попробовать ещё') : text('Тыңдау', 'Послушать')}</button></ExerciseFoot>
      : <ExerciseFoot locale={locale} tip={text('Сөзді тыңдап, қайтала.', 'Послушай слово и повтори.')}>
        <button id="g2VerbPlayPageBtn" className="btn btn-secondary" type="button" onClick={() => { if (playing) store.stop(); else void store.playCards(); }}>{playing ? listening : text('Барлығын тыңдау', 'Послушать все')}</button>
        <button id="g2VerbNextPageBtn" className="btn exercise-next" type="button" onClick={() => store.nextPage()}>{text('Келесі', 'Дальше')}</button></ExerciseFoot>}
  </div>;
}

export function VerbPractice({ store }: { store: VerbStore }) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const host = document.getElementById('g2VerbModule');
  return snapshot.active && host ? createPortal(<VerbScreen store={store} snapshot={snapshot} />, host) : null;
}
