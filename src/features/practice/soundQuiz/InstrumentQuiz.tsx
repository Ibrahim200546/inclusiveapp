import { useCallback, useMemo } from 'react';
import type { Locale } from '../learning/content';
import type { LearningState } from '../learning/session';
import type { SoundLibrary } from '../learning/listeningStore';
import { SoundQuiz, type QuizClip, type QuizTexts } from './SoundQuiz';

const texts: QuizTexts = {
  title: ['Музыкалық аспаптар', 'Музыкальные инструменты'], icon: '🎼', group: ['Аспаптар', 'Инструменты'],
  hint: ['Дыбысты тыңдап, қай аспап ойнағанын анықтаңыз', 'Прослушайте звук и определите, какой инструмент играет'],
  first: ['Алдымен дыбысты тыңдаңыз.', 'Сначала послушайте звук.'], playing: ['Тыңдаңыз…', 'Слушайте…'],
  choose: ['Қай аспап ойнады? Таңдап, «Жауап беру» батырмасын басыңыз.', 'Какой инструмент звучал? Выберите и нажмите «Ответить».'],
  again: ['Дыбысты қайта тыңдаңыз.', 'Прослушайте звук ещё раз.'], done: ['Барлық аспапты таптыңыз!', 'Вы узнали все инструменты!'],
};
type GradesApi = Window & { CorexGrades?: { recordRecognition(objective: string, detail: Record<string, unknown>): boolean } };

/** Grade 3 «Аспаптар»: the shared instrument bank with pictures and an explicit answer. */
export function InstrumentQuiz({ sounds, locale }: { sounds: SoundLibrary; locale: Locale }) {
  const profile = useMemo(() => sounds.profile(3, 'instruments'), [sounds]);
  const clips = useMemo(() => profile.items.map((item): QuizClip => ({ id: item.id, answer: item.id, labels: [item.kk!, item.ru!], src: item.audio!,
    instrument: true, fallback: item.icon! })), [profile]);
  const save = useCallback((state: LearningState) => (window as GradesApi).CorexGrades?.recordRecognition(`${profile.category}:${profile.stage}`,
    { stage: profile.stage, completed: state.results.length, results: state.results, attempts: state.attempts }) ?? false, [profile]);
  return <SoundQuiz clips={clips} texts={texts} locale={locale} back="grade0SoundsMenu" choices={sounds.choiceCount(profile)} autoPlay onProgress={save} />;
}
