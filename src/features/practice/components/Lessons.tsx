import { useSyncExternalStore, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import type { Locale } from '../learning/content';
import type { SoundLibrary } from '../learning/listeningStore';
import type { GradeStore } from '../menus/gradeStore';
import { useActiveScreen } from '../navigation/navigationContext';
import { MathExamples } from '../lessons/MathExamples';
import { Punctuation } from '../lessons/Punctuation';
import { SoundPairs } from '../lessons/SoundPairs';
import { SpeechPyramids } from '../lessons/SpeechPyramids';
import { StressLetters } from '../lessons/StressLetters';
import { FolkSongs } from '../soundQuiz/FolkSongs';
import { InstrumentQuiz } from '../soundQuiz/InstrumentQuiz';
import { SingerVoices } from '../soundQuiz/SingerVoices';

const lessons: Record<string, ComponentType<{ locale: Locale }>> = {
  g0SentenceEkpin: StressLetters, g2MathMisaldary: MathExamples, g0TaskDybysAzhyratu: SoundPairs,
  g2Punctuation: Punctuation, speechPyramids: SpeechPyramids, g3SingerVoices: SingerVoices, g3FolkSongs: FolkSongs,
};

/** These lessons live only while their screen is open: leaving unmounts them and releases everything they hold. */
export function Lessons({ locale, grades, sounds }: { locale: Locale; grades: GradeStore; sounds: SoundLibrary }) {
  const active = useActiveScreen(), { current } = useSyncExternalStore(grades.subscribe, grades.getSnapshot);
  if (active === 'g0Task3' && current === 3) return createPortal(<InstrumentQuiz sounds={sounds} locale={locale} />, document.getElementById(active)!);
  const Lesson = active ? lessons[active] : undefined;
  return Lesson ? createPortal(<Lesson locale={locale} />, document.getElementById(active!)!, active!) : null;
}
