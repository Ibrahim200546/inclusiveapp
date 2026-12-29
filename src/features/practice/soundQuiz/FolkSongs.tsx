import type { Locale } from '../learning/content';
import { SoundQuiz, type QuizClip, type QuizTexts } from './SoundQuiz';

// The recordings have neutral names, so that a file name does not give the answer away.
const songs: { id: string; labels: [string, string]; sample: string }[] = [
  { id: 'balkadisha', labels: ['Балқадиша', 'Балкадиша'], sample: 'take-a' },
  { id: 'dudarai', labels: ['Дударай', 'Дударай'], sample: 'take-b' },
  { id: 'yapurai', labels: ['Япурай', 'Япурай'], sample: 'take-c' },
];
const clips: QuizClip[] = songs.map(({ id, labels, sample }) => ({ id, answer: id, labels, fallback: labels[0][0],
  src: `sounds/folk-songs/${sample}.mp3`, image: `images/folk-songs/${id}.webp` }));
const texts: QuizTexts = {
  title: ['Халық әндері', 'Народные песни'], icon: '🎶', group: ['Әндер', 'Песни'],
  hint: ['Әнді тыңдап, оның атын табыңыз', 'Прослушайте песню и определите её название'],
  first: ['Алдымен әнді тыңдаңыз.', 'Сначала послушайте песню.'], playing: ['Әнді тыңдаңыз.', 'Послушайте песню.'],
  choose: ['Қай ән орындалды? Таңдаңыз.', 'Какая песня звучала? Выберите её.'], again: ['Әнді қайта тыңдаңыз.', 'Прослушайте песню ещё раз.'],
  done: ['Барлық әнді таптыңыз!', 'Вы узнали все песни!'],
};

/** Grade 3 «Халық әндері»: recognise a Kazakh folk song by its recording. */
export function FolkSongs({ locale }: { locale: Locale }) {
  return <SoundQuiz clips={clips} texts={texts} locale={locale} back="grade3Menu" />;
}
