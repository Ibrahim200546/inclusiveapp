import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioWindow } from '../audio/types';
import type { Locale } from '../learning/content';
import { useNavigator } from '../navigation/navigationContext';
import { findClipProblem, type ClipProblem } from './clips';
import { SoundQuiz, type QuizClip, type QuizTexts } from './SoundQuiz';
import { ExerciseBar } from '../exercise/ExerciseFrame';

// The links are listening references, not recordings licensed for redistribution.
const singers: { id: string; labels: [string, string]; sample: string; song?: string; url?: string }[] = [
  { id: 'kairat-nurtas', labels: ['Қайрат Нұртас', 'Кайрат Нуртас'], sample: 'take-a', song: 'Ауырмайды жүрек', url: 'https://www.youtube.com/watch?v=OKYZAambb88' },
  { id: 'dimash', labels: ['Димаш Құдайберген', 'Димаш Кудайберген'], sample: 'take-b', song: 'Дайдидау', url: 'https://www.youtube.com/watch?v=BTXIxXPee3U' },
  { id: 'roza-rymbaeva', labels: ['Роза Рымбаева', 'Роза Рымбаева'], sample: 'take-c', song: 'Әлия', url: 'https://qazaqstan.tv/ru/videos/220833' },
  { id: 'bayansulu', labels: ['Баянсұлу', 'Баянсулу'], sample: 'take-d' },
  { id: 'erke-esmakhan', labels: ['Ерке Есмахан', 'Ерке Есмахан'], sample: 'take-e' },
  { id: 'sadraddin', labels: ['Садраддин', 'Садраддин'], sample: 'take-f' },
];
const readyClips: QuizClip[] = singers.map(({ id, labels, sample }) => ({ id, answer: id, labels, fallback: labels[0][0],
  src: `sounds/singer-voices/${sample}.mp3`, image: `images/singers/${id}.webp` }));
/** Three cards per question fit every screen; the wrong answers are drawn from the other singers. */
const choiceCount = 3;
const texts: QuizTexts = {
  title: ['Әншілердің дауысы', 'Голоса певцов'], icon: '🎵', group: ['Әншілер', 'Исполнители'],
  hint: ['Берілген дауысты тыңдап, кім ән айтатынын анықтаңыз', 'Прослушайте голос и определите, кто поёт'],
  first: ['Алдымен жазбаны тыңдаңыз.', 'Сначала послушайте запись.'], playing: ['Жазбаны тыңдаңыз.', 'Послушайте запись.'],
  choose: ['Кім ән айтты? Әншіні таңдаңыз.', 'Кто пел? Выберите исполнителя.'], again: ['Жазбаны қайта тыңдаңыз.', 'Прослушайте запись ещё раз.'],
  done: ['Барлық дауысты таптыңыз!', 'Вы узнали все голоса!'],
};
type Message = ClipProblem | 'incomplete' | 'names' | 'checking';
const badFile: [string, string] = ['Жазба ашылмады. 1–30 секундтық дыбыс файлын таңдаңыз (12 МБ-қа дейін).', 'Запись не открылась. Выберите аудиофайл длиной 1–30 секунд, до 12 МБ.'];
const messages: Record<Message, [string, string]> = {
  incomplete: ['Барлық есім мен файлды енгізіп, рұқсатты растаңыз.', 'Укажите все имена и файлы и подтвердите разрешение.'],
  names: ['Үш түрлі әншінің есімін жазыңыз.', 'Укажите имена трёх разных певцов.'],
  checking: ['Жазбаларды тексеріп жатырмыз…', 'Проверяем записи…'],
  duplicate: ['Бір файл бірнеше рет таңдалған.', 'Один и тот же файл выбран несколько раз.'],
  silence: ['Жазбаның бірінде дыбыс жоқ.', 'В одной из записей нет звука.'], file: badFile, duration: badFile,
};

/** Grade 3: recognise a singer by voice. A teacher may replace the clips; files never leave the page. */
export function SingerVoices({ locale }: { locale: Locale }) {
  const navigator = useNavigator(), text = (value: [string, string]) => value[locale === 'ru' ? 1 : 0];
  const [ownPack, setOwnPack] = useState(false), [clips, setClips] = useState<QuizClip[] | null>(null);
  const [names, setNames] = useState(['', '', '']), [files, setFiles] = useState<(File | null)[]>([null, null, null]);
  const [approved, setApproved] = useState(false), [message, setMessage] = useState<Message | null>(null);
  const version = useRef(0), urls = useRef<string[]>([]);
  const release = useCallback(() => { version.current++; urls.current.forEach(url => URL.revokeObjectURL(url)); urls.current = []; }, []);
  useEffect(() => release, [release]);

  function switchPack(own: boolean) {
    release(); setOwnPack(own); setClips(null); setFiles([null, null, null]); setApproved(false); setMessage(null);
  }
  async function prepare() {
    const clean = names.map(name => name.normalize('NFC').trim().replace(/\s+/g, ' '));
    if (!approved || clean.some(name => !name) || files.some(file => !file)) { setMessage('incomplete'); return; }
    if (new Set(clean.map(name => name.toLocaleLowerCase())).size !== clean.length) { setMessage('names'); return; }
    const token = ++version.current, isCurrent = () => token === version.current;
    setMessage('checking');
    const problem = await findClipProblem(files as File[], window as AudioWindow, isCurrent);
    if (!isCurrent()) return;
    if (problem) { setMessage(problem); return; }
    urls.current = (files as File[]).map(file => URL.createObjectURL(file));
    setMessage(null);
    setClips(clean.map((name, index) => ({ id: `own-${index}`, answer: `own-${index}`, labels: [name, name], src: urls.current[index], fallback: name[0] })));
  }
  const teacher = <div className="singer-teacher">
    <button type="button" className="btn btn-secondary" onClick={() => switchPack(!ownPack)}>{ownPack ? text(['Дайын жазбаларға оралу', 'Вернуться к готовым записям'])
      : text(['Педагогке: өз жазбаларын таңдау', 'Педагогу: выбрать свои записи'])}</button>
    {ownPack && !clips && <fieldset disabled={message === 'checking'}><legend>{text(['Педагогке', 'Педагогу'])}</legend>
      <p>{text(['Үш танымал әншінің дауысы анық естілетін, 1–30 секундтық рұқсат етілген үзінділерді таңдап, есімдерін жазыңыз. Файлдар тек осы бетте қолданылады.',
        'Выберите разрешённые фрагменты длиной 1–30 секунд, где отчётливо слышны три известных певца, и укажите их имена. Файлы используются только на этой странице.'])}</p>
      {names.map((name, index) => <div key={index}>
        <label>{text(['Әншінің есімі', 'Имя певца'])} {index + 1}<input type="text" maxLength={80} value={name} onChange={event => setNames(names.map((value, i) => i === index ? event.target.value : value))} /></label>
        <label>{text(['Дыбыс файлы', 'Аудиозапись'])} {index + 1}<input type="file" accept="audio/*"
          onChange={event => { const file = event.target.files?.[0] ?? null; setFiles(files.map((value, i) => i === index ? file : value)); }} /></label>
      </div>)}
      <details><summary>{text(['Ұсынылған орындаушылар', 'Рекомендованные исполнители'])}</summary>
        <p>{text(['Сілтемелер тек танысуға арналған. Ойынға пайдалануға рұқсат етілген аудиофайлдарды таңдаңыз.', 'Ссылки даны для ознакомления. Для игры выберите аудиофайлы, на использование которых у вас есть разрешение.'])}</p>
        <ul>{singers.filter(singer => singer.url).map(singer => <li key={singer.id}><a href={singer.url} target="_blank" rel="noopener noreferrer">{text(singer.labels)} · «{singer.song}»</a></li>)}</ul>
        <button type="button" className="btn btn-secondary" onClick={() => setNames(names.map((name, index) => name.trim() || files[index] ? name : text(singers[index].labels)))}>{text(['Осы есімдерді енгізу', 'Подставить эти имена'])}</button>
      </details>
      <label><input type="checkbox" checked={approved} onChange={event => setApproved(event.target.checked)} /> {text(['Жазбаларды сабақта пайдалануға рұқсат бар, есімдер дұрыс.', 'Записи можно использовать на занятии, имена указаны правильно.'])}</label>
      <button type="button" className="btn btn-success" onClick={() => void prepare()}>{text(['Жазбаларды дайындау', 'Подготовить записи'])}</button>
    </fieldset>}
    <p role="status">{message && text(messages[message])}</p>
  </div>;
  const current = ownPack ? clips : readyClips;
  if (current) return <SoundQuiz key={ownPack ? 'own' : 'ready'} clips={current} texts={texts} locale={locale} back="grade3Menu" choices={choiceCount}>{teacher}</SoundQuiz>;
  return <div className="exercise" data-react-owned="true" data-i18n-managed="true">
    <ExerciseBar back={text(['Артқа', 'Назад'])} onBack={() => navigator.navigate('grade3Menu')} />
    <main className="exercise-main sound-quiz"><h2>{text(texts.title)}</h2>
    {teacher}</main>
  </div>;
}
