import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { exercises, exerciseKey, propertyModes } from '../choiceExercises/content';
import type { ChoiceStore, SampleNotice } from '../choiceExercises/store';
import { hasSound } from '../soundQuiz/clips';
import { AnswerMark, AnswersLabel, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, ExerciseStage, ResultButton, SoundSource, Verdict, type Result, type Tone } from '../exercise/ExerciseFrame';
import { answerColumns, plainTitle, splitLabel } from '../exercise/text';
import { getPracticeLocale, subscribeToPracticeLocale } from '../runtime/bridge';
import { useNavigator } from '../navigation/navigationContext';

function SampleInput({ id, label, kind, store }: { id: string; label: string; kind: 'required' | 'optional'; store: ChoiceStore }) {
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  return <label>{label}<input type="file" accept="audio/*" data-speaker={kind === 'required' ? id : undefined} data-intonation-sample={kind === 'optional' ? id : undefined} style={{ display: 'block', maxWidth: '100%', minHeight: 44 }} onChange={async event => {
    const token = ++generation.current, version = store.getSnapshot().sampleVersion, input = event.currentTarget, file = input.files?.[0]; store.sample(id);
    if (!file) return;
    let context: AudioContext | undefined;
    try {
      if (file.size > 12 * 1024 * 1024) throw new Error('size');
      const buffer = await file.arrayBuffer();
      const fingerprint = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buffer))).join('-');
      context = new AudioContext(); const decoded = await context.decodeAudioData(buffer);
      if (token !== generation.current || version !== store.getSnapshot().sampleVersion) return;
      if (!(decoded.duration > 0 && decoded.duration <= 30)) throw new Error('file');
      if (!hasSound(decoded)) throw new Error('silence');
      if (Object.values(store.getSnapshot().samples).some(s => s.fingerprint === fingerprint)) throw new Error('duplicate');
      store.sample(id, { src: URL.createObjectURL(file), fingerprint });
    } catch (error) { if (token === generation.current && version === store.getSnapshot().sampleVersion) { input.value = ''; const reason = error instanceof Error ? error.message : ''; store.rejectSample(reason === 'duplicate' || reason === 'silence' ? reason : 'file'); } }
    finally { await context?.close().catch(() => {}); }
  }} /></label>;
}
export function ChoicePractice({ store }: { store: ChoiceStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), locale = useSyncExternalStore(subscribeToPracticeLocale, getPracticeLocale);
  const navigator = useNavigator(), index = locale === 'ru' ? 1 : 0;
  const t = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  const host = state.screen && document.getElementById(state.screen), exercise = exercises[exerciseKey(state.screen, state.mode)];
  if (!host || !exercise) return null;
  const messages = { idle: t('Алдымен жазбаны тыңда.', 'Сначала послушай запись.'), playing: t('Тыңда…', 'Слушай…'), ready: t('Жауапты таңда.', 'Выбери ответ.'),
    correct: t('✓ Дұрыс!', '✓ Правильно!'), wrong: t('Қате. Тағы бір рет ойланып көр.', 'Ошибка. Подумай ещё раз.'),
    error: t('Дыбыс ойнатылмады. Қайта тыңдап көр.', 'Запись не прозвучала. Попробуй ещё раз.'), setup: t('Педагог үш үлгіні таңдаған соң бастауға болады.', 'Можно начать, когда педагог выберет три образца.') };
  const chosen = Object.keys(state.samples).length, total = exercise.choices.length;
  const notices: Record<Exclude<SampleNotice, ''>, string> = {
    duplicate: t('Осы файл таңдалған. Басқа жазбаны таңдаңыз.', 'Этот файл уже выбран. Нужна другая запись.'),
    silence: t('Жазбада дыбыс жоқ. Басқа жазбаны таңдаңыз.', 'В записи нет звука. Выберите другую запись.'),
    file: t('Файл ашылмады. 30 секундтан аспайтын аудиожазбаны таңдаңыз.', 'Не удалось принять файл. Выберите аудиозапись длиной до 30 секунд.'),
    partial: t(`${chosen}/${total} жазба қабылданды. Қалған жазбаларды таңдаңыз.`, `Принято записей: ${chosen}/${total}. Выберите оставшиеся записи.`),
    ready: t('Педагогтің үш жазбасы дайын. Алдымен тыңда.', 'Три записи педагога готовы. Сначала послушай.'),
    default: t('Бастапқы жазбалар таңдалды.', 'Выбраны исходные записи.'),
  };
  const source = state.phase === 'playing' ? 'playing' : ['ready', 'wrong', 'correct'].includes(state.phase) ? 'listened' : 'idle';
  const locked = !['playing', 'ready', 'wrong'].includes(state.phase), language = locale === 'ru' ? 'ru' : 'kk';
  const result: Result = state.phase === 'correct' || state.phase === 'wrong' ? state.phase : undefined;
  const answer = exercise.choices.find(choice => choice.id === state.picked);
  return createPortal(<section className="exercise learning-wrap" data-result={result} data-react-owned="true" data-i18n-managed="true" data-card-audio="true">
    <ExerciseBar back={t('Артқа', 'Назад')} destination={exercise.back} onBack={() => navigator.navigate(exercise.back)} index={state.index} total={state.total} />
    <ExerciseMain fitKey={[state.screen, state.mode, state.index, state.phase, state.notice, locale].join()} data-speech-listening={state.screen === 'g2Task5' ? '2' : state.screen === 'g3Task2' ? '3' : state.screen === 'g4Task2' ? '4' : undefined} data-mode={state.mode}>
     <div className="exercise-lead">
      <ExerciseHead locale={language} index={exercise.samples === 'required' && state.phase === 'setup' ? undefined : state.index} result={result} title={plainTitle(exercise.title[index])} sub={exercise.prompt[index]}
        answer={answer && splitLabel(answer.labels[index]).caption} retry={t('Дыбысты қайта тыңда да, басқа жауапты таңда.', 'Послушай ещё раз и выбери другой ответ.')} />
      {(state.screen === 'g2Task5' || exercise.samples) && <div className="exercise-tools">{state.screen === 'g2Task5' && <div className="exercise-setting"><label htmlFor="g2SoundPropertyMode" id="g2SoundPropertyLabel">{t('Жаттығуды таңда', 'Выбери упражнение')}</label>
        <select id="g2SoundPropertyMode" value={state.mode} onChange={e => store.mode(e.target.value)}>{propertyModes.map(mode => <option value={mode} key={mode}>{exercises[mode].title[index]}</option>)}</select></div>}
      {exercise.samples && <details className="exercise-teacher" key={`${state.sampleVersion}-${chosen === total}`} open={exercise.samples === 'required' && chosen !== total} data-intonation-setup={exercise.samples === 'optional' ? '' : undefined}><summary>{t('Педагогке: үлгілерді таңдау', 'Педагогу. Выбрать образцы')}</summary><div className="exercise-sheet">
        <p>{exercise.samples === 'optional' ? t('Мүмкін болса, бір сөйлемді үш түрлі интонациямен жазыңыз. Үш жазба да таңдалғанда ғана жаңа жинақ қолданылады. Әр жазба 30 секундқа дейін. Файлдар ешқайда жіберілмейді.',
          'По возможности запишите одно предложение с тремя разными интонациями. Новый набор применяется только после выбора всех трёх записей. Каждая запись до 30 секунд. Файлы никуда не отправляются.')
          : t('Үш бөлек аудиожазбаны таңдаңыз: бала, ересек және олардың диалогі. Әр үлгі 30 секундқа дейін. Жазбалар осы бетте ғана қолданылады.', 'Выберите три разные записи: ребёнок, взрослый и их диалог. До 30 секунд каждая. Файлы используются только на этой странице.')}</p>
        {exercise.choices.map(choice => <p key={choice.id}><SampleInput id={choice.id} label={choice.labels[index]} kind={exercise.samples!} store={store} /></p>)}
        {exercise.samples === 'optional' && <button type="button" className="btn btn-secondary" data-intonation-default="" onClick={store.clearSamples}>{t('Бастапқы жазбаларға оралу', 'Вернуть исходные записи')}</button>}
        {state.notice && <p>{notices[state.notice]}</p>}
      </div></details>}</div>}
      <ExerciseStage locale={language} state={source}>
        <SoundSource speech label={t('Тыңдау / қайталау', 'Слушать / повторить')} state={source}
          disabled={['playing', 'correct', 'setup'].includes(state.phase)} onClick={() => void store.play()} />
        <div className="learning-feedback feedback" id={exercise.feedback} data-tone={state.notice ? undefined : state.phase} role="status">{state.notice ? notices[state.notice] : <Verdict result={result}>{messages[state.phase]}</Verdict>}</div>
      </ExerciseStage>
     </div>
     <div className="exercise-choices">
      <AnswersLabel locale={language} locked={locked && !result} result={result} />
      <div className="exercise-answers learning-sound-options" style={answerColumns(exercise.choices.length)}>{exercise.choices.map(choice => {
        const { picture, caption } = splitLabel(choice.labels[index]);
        const tone: Tone = state.picked !== choice.id ? undefined : state.phase === 'correct' ? 'correct' : state.phase === 'wrong' ? 'wrong' : undefined;
        return <button key={choice.id} type="button" className="exercise-answer" data-speech-answer={choice.id} data-tone={tone} disabled={locked} onClick={() => store.answer(choice.id)}>
          {(choice.image || picture) && <span className="exercise-picture" aria-hidden="true">{choice.image ? <img src={choice.image} alt="" /> : picture}</span>}
          <span className="exercise-caption" data-short={!choice.image && !picture && caption.length <= 3 ? '' : undefined}>{caption}</span><AnswerMark tone={tone} />
        </button>;
      })}</div>
     </div>
    </ExerciseMain>
    <ExerciseFoot locale={language} result={result} locked={locked && !result} tip={state.phase === 'setup' ? messages.setup : undefined}>
      <ResultButton speech locale={language} result={result} onNext={store.next} onRetry={() => void store.play()} /></ExerciseFoot>
  </section>, host);
}
