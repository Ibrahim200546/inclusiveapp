import { PracticeNotices } from './components/PracticeNotices';
import { ChoicePractice } from './components/ChoicePractice';
import type { ChoiceStore } from './choiceExercises/store';
import { TextRecordingPractice } from './components/TextRecordingPractice';
import type { TextRecordingStore } from './textRecording/store';
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { TopControls } from "./components/TopControls";
import { getPracticeLocale, subscribeToPracticeLocale } from "./runtime/bridge";
import { useActiveScreen } from "./navigation/navigationContext";
import { ListeningPractice } from './components/ListeningPractice';
import type { ListeningStore, SoundLibrary } from './learning/listeningStore';
import { Lessons } from './components/Lessons';
import { CurriculumPractice } from './components/CurriculumPractice';
import type { CurriculumStore } from './curriculum/store';
import { menuScreen } from './menus/screens';
import type { GradeRuntime } from './runtime/grades';
import type { ReadingRuntime } from './runtime/reading';
import { ReadingPractice } from './components/ReadingPractice';
import type { CardRuntime } from './runtime/cards';
import { CardPractice } from './components/CardPractice';
import { VerbPractice } from './components/VerbPractice';
import type { VerbStore } from './verbs/store';
import { ArticulationMap } from './components/ArticulationMap';
import type { ArticulationStore } from './articulation/store';
import { ArticulationLessons } from './components/ArticulationLessons';
import type { LessonStore } from './articulationLessons/store';
import { VowelPractice } from './components/VowelPractice';
import type { VowelStore } from './vowels/store';
import { VoiceModePractice } from './components/VoiceModePractice';
import type { VoiceModeStore } from './voiceModes/store';
import { VoicePresencePractice } from './components/VoicePresencePractice';
import type { PresenceRuntime } from './runtime/voicePresence';

import { TrainPractice } from './components/TrainPractice';
import { TrainModelStatus } from './components/TrainModelStatus';
import { trainModel } from './train/modelRuntime';
import type { TrainStore } from './train/store';
import { FrogPractice } from './components/FrogPractice';
import type { FrogRuntime } from './runtime/frog';
import { RepeatRhythmPractice } from './components/RepeatRhythmPractice';
import type { RhythmStore } from './repeatRhythm/store';
import { OneBreathPractice } from './components/OneBreathPractice';
import type { BreathStore } from './oneBreath/store';

export function PracticeApp({ topControlsRoot, learning, curriculum, grades, reading, cards, verbs, articulation, articulationLessons, vowels, voiceModes, voicePresence, train, frog, repeatRhythm, oneBreath, textRecording, choiceExercises }: {
  topControlsRoot: HTMLElement;
  learning: { store: ListeningStore; sounds: SoundLibrary };
  curriculum: CurriculumStore;
  grades: GradeRuntime;
  reading: ReadingRuntime;
  cards: CardRuntime;
  verbs: VerbStore;
  articulation: ArticulationStore;
  articulationLessons: LessonStore;
  vowels: VowelStore;
  voiceModes: VoiceModeStore;
  voicePresence: PresenceRuntime;
  train: TrainStore;
  frog: FrogRuntime;
  repeatRhythm: RhythmStore;
  oneBreath: BreathStore;
  textRecording: TextRecordingStore;
  choiceExercises: ChoiceStore;
}) {
  const locale = useSyncExternalStore(subscribeToPracticeLocale, getPracticeLocale);
  const screen = useActiveScreen();
  // The menu has its own bar with language and settings.
  const ownBar = screen === menuScreen;

  return <>
    <PracticeNotices />
    <ReadingPractice runtime={reading} grades={grades.store} />
    <CardPractice runtime={cards} />
    <VerbPractice store={verbs} />
    <ArticulationMap store={articulation} />
    <ArticulationLessons store={articulationLessons} />
    <VowelPractice store={vowels} alphabet={reading.alphabet} />
    <VoiceModePractice store={voiceModes} alphabet={reading.alphabet} />
    <VoicePresencePractice runtime={voicePresence} />
    <TrainPractice store={train} />
    <FrogPractice runtime={frog} alphabet={reading.alphabet} />
    <RepeatRhythmPractice store={repeatRhythm} />
    <OneBreathPractice store={oneBreath} />
    <TextRecordingPractice store={textRecording} />
    <ChoicePractice store={choiceExercises} />
    <TrainModelStatus model={trainModel} locale={locale} />
    <ListeningPractice store={learning.store} sounds={learning.sounds} />
    <Lessons locale={locale} grades={grades.store} sounds={learning.sounds} />
    <CurriculumPractice store={curriculum} alphabet={reading.alphabet} />
    {!ownBar && createPortal(<TopControls locale={locale} />, topControlsRoot)}
  </>;
}
