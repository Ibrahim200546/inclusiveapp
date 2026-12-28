import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { ReadingRuntime } from '../runtime/reading';
import type { GradeStore } from '../menus/gradeStore';
import { classContext } from '../learning/content';
import { useNavigator } from '../navigation/navigationContext';
import { normalizeInput, presets, splitWord, titles } from '../reading/content';
import type { ReadingProgress, ReadingSnapshot, ReadingStatus } from '../reading/store';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain } from '../exercise/ExerciseFrame';
import { AlphabetSheet } from '../exercise/AlphabetSheet';
import { plainTitle } from '../exercise/text';
import '../reading/reading.css';
import '../reading/layout.css';
import '../reading/letterCard.css';

const statuses: Record<ReadingStatus, [string, string]> = {
  '': ['', ''], playing: ['Тыңдаңыз…', 'Слушайте…'], audioError: ['Дыбыс жүктелмеді. Қайталап көріңіз.', 'Звук не загрузился. Попробуйте ещё раз.'],
  notRecorded: ['Бұл мәтіннің жазбасы жоқ. Педагогпен бірге оқыңыз.', 'Для этого текста нет записи. Прочитайте его с педагогом.'],
};
const progress: Record<ReadingProgress, [string, string]> = {
  '': ['', ''], listenFirst: ['Алдымен үлгіні тыңдаңыз.', 'Сначала прослушайте образец.'], heard: ['✓ Үлгі тыңдалды. Енді қайталаңыз.', '✓ Образец прослушан. Теперь повторите.'],
  confirmed: ['✓ Педагог белгісі сақталды.', '✓ Отметка педагога сохранена.'], unsaved: ['✓ Қайталанды. Нәтиже осы экранда.', '✓ Повторено. Результат на этом экране.'],
};
/** «Буындап оқу» and the reading pyramids: choose or type a text, listen to it part by part, read it aloud. */
function ReadingScreen({ runtime, grades, snapshot }: { runtime: ReadingRuntime; grades: GradeStore; snapshot: ReadingSnapshot }) {
  const { store, alphabet } = runtime;
  const { mode, locale, input, rows, split, playing, activeIndex, status } = snapshot;
  const { junior } = useSyncExternalStore(grades.subscribe, grades.getSnapshot);
  const navigator = useNavigator(), heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  // A long pyramid scrolls inside its card: the row that sounds stays in sight.
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { if (activeIndex !== null) card.current?.querySelector('.active')?.scrollIntoView?.({ block: 'nearest' }); }, [activeIndex]);
  const language = locale === 'ru' ? 1 : 0, text = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  const suffix = { split: '', syllables: '2', words: '3', sentences: '4' }[mode], syllables = mode === 'syllables';
  const empty = !rows.length && !split.length;
  const placeholder = mode === 'split' ? text('Сөз немесе сөйлем енгізіңіз…', 'Введите слово или предложение…')
    : syllables ? text('Буын', 'Слог') : mode === 'words' ? text('Сөз', 'Слово') : text('Сөйлем', 'Предложение');
  const sub = mode === 'split' ? text('Сөзді буындарға бөліп оқыңыз!', 'Разделите слово на слоги и прочитайте!')
    : mode === 'words' ? text('Сөзді буынға бөліп, пирамиданы өсіреміз: әуелі бірінші буын, содан кейін буындар тізбегі толық сөзге дейін.', 'Разделяем слово на слоги и растим пирамиду: сначала первый слог, затем цепочку слогов до целого слова.')
      : mode === 'sentences' ? text('Сөз немесе қысқа сөйлем жазыңыз. Пирамида енгізілген сөздерден құралады.', 'Введите слово или короткое предложение. Пирамида составляется из введённых слов.')
        : snapshot.context === 'voice' ? text('Үлгіні тыңдаңыз. Буындарды анық дауыспен қайталаңыз.', 'Послушайте образец. Повторите слоги отчётливым голосом.')
          : snapshot.context === 'sounds' ? text('Буындарды тыңдап, дыбыстарды анық қайталаңыз.', 'Послушайте слоги и отчётливо повторите звуки.')
            : text('Буындарды бір деммен айтыңыз. Қиналсаңыз, тоқтап, демалыңыз.', 'Произнесите слоги на одном выдохе. Если трудно, остановитесь и отдохните.');
  const row = (index: number, className: string) => ({ type: 'button' as const, className: `${className}${activeIndex === index ? ' active' : ''}`, onClick: () => void store.play(index) });
  return <section id={syllables ? 'learningSyllableContext' : undefined} className="exercise reading" data-mode={mode} lang={locale}
    aria-labelledby={`tynsbyTitle${suffix}`} data-react-owned="true" data-i18n-managed="true" data-reading-audio="true">
    <ExerciseBar back={text('Артқа', 'Назад')} note={syllables ? classContext(junior, locale) : undefined} onBack={() => navigator.navigate(snapshot.returnScreen)} />
    <ExerciseMain fitKey={[input, rows.length, split.length, status, snapshot.progress, locale].join()}>
      <div className="exercise-lead">
        <ExerciseHead id={`tynsbyTitle${suffix}`} ref={heading} locale={locale} title={plainTitle(titles[mode][language])} sub={sub} />
        <div className="exercise-set">
          <AlphabetSheet locale={locale} audio={alphabet} />
          <div id={`tynsbyPresets${suffix}`} className="learning-stages exercise-strip" role="group" aria-label={text('Дайын үлгілер', 'Готовые примеры')}>{presets[mode][locale].map(value =>
            <button type="button" key={value} aria-pressed={!empty && normalizeInput(mode, value, true) === input} onClick={() => store.preset(value)}>
              {mode === 'split' ? splitWord(value).join('-') : value}</button>)}</div>
        </div>
        <form id={`tynsbyInputRow${suffix}`} className="reading-form" onSubmit={event => { event.preventDefault(); store.generate(); }}>
          <input id={`tynsbyInput${suffix}`} className="exercise-input" type="text" value={input} placeholder={placeholder} aria-label={placeholder} autoComplete="off"
            maxLength={syllables ? 2 : mode === 'words' ? 24 : mode === 'sentences' ? 64 : undefined} onChange={event => store.setInput(event.target.value)} />
          <button type="submit" id={`tynsbyBtn${suffix}`} className="btn btn-secondary">{mode === 'split' ? text('Буындарға бөлу', 'Разделить на слоги')
            : mode === 'sentences' ? text('Құрастыру', 'Составить') : text('Көрсету', 'Показать')}</button>
        </form>
      </div>
      <div className="exercise-choices">
        <div id={mode === 'split' ? 'tynsbyDisplay' : `tynsbyPyramid${suffix}`} className="exercise-card reading-text" ref={card} data-long={rows.length > 5 ? '' : undefined}>
          {empty && <span className="reading-empty">{mode === 'split' ? text('Буындар осында пайда болады…', 'Слоги появятся здесь…')
            : text('Үлгіні таңдаңыз немесе өзіңіз жазыңыз.', 'Выберите пример или введите свой.')}</span>}
          {split.map((part, index) => 'space' in part ? <div key={index} className="tynsby-space" />
            : <button key={index} {...row(index, 'tynsby-syllable')}><span>{part.text}</span>
              <svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M2 2Q50 22 98 2" /></svg></button>)}
          {rows.map((parts, index) => <div key={index} className="reading-row">{syllables
            ? parts.map((part, column) => <button key={column} {...row(index * 2 + column, 'tynsby-pyramid-syl2')}>{part}</button>)
            : <button {...row(index, mode === 'words' ? 'tynsby-word-row3' : 'tynsby-sentence-row4')}>{parts.map((part, column) =>
              <span key={column} data-new={column === index ? '' : undefined}>{part}</span>)}</button>}
          </div>)}
        </div>
        <div className="reading-status learning-feedback" data-tone={status === 'audioError' || status === 'notRecorded' ? 'error' : undefined}>
          <p id={`tynsbyStatus${suffix}`} role="status">{statuses[status][language]}</p>
          {syllables && <p className="learning-context-progress" role="status">{progress[snapshot.progress][language]}</p>}
        </div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={locale} tip={empty ? text('Алдымен мәтінді таңдаңыз.', 'Сначала выберите текст.') : mode === 'split' || syllables ? text('Буынды бассаңыз, ол дыбысталады.', 'Нажмите на слог, чтобы его послушать.')
      : text('Жолды бассаңыз, ол дыбысталады.', 'Нажмите на строку, чтобы её послушать.')}>
      {syllables && <button type="button" className="btn btn-secondary" disabled={playing || snapshot.confirmed} onClick={store.confirm}>{text('Педагог: қайталады', 'Педагог: повторил')}</button>}
      <button type="button" id={mode === 'split' ? 'tynsbyPlayAll' : `tynsbyListenBtn${suffix}`} className="btn exercise-next" disabled={empty}
        onClick={() => { if (playing) store.stop(); else void store.play(); }}>{playing ? text('Тоқтату', 'Остановить') : text('Барлығын тыңдау', 'Слушать всё')}</button>
    </ExerciseFoot>
  </section>;
}

export function ReadingPractice({ runtime, grades }: { runtime: ReadingRuntime; grades: GradeStore }) {
  const snapshot = useSyncExternalStore(runtime.store.subscribe, runtime.store.getSnapshot);
  if (!snapshot) return null;
  const host = document.getElementById(snapshot.host);
  return host ? createPortal(<ReadingScreen key={snapshot.host} runtime={runtime} grades={grades} snapshot={snapshot} />, host) : null;
}
