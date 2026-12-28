import './data/runtime';
import { initializeNativeUpdates } from '@/lib/native-updates';
import { installRewards } from './rewards/runtime';
import { installChoiceExercises } from './runtime/choiceExercises';
import { installTextRecording } from './runtime/textRecording';
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { PracticeApp } from "./PracticeApp";
import { installPracticeNavigation } from "./runtime/navigation";
import { NavigationContext } from "./navigation/navigationContext";
import { installPracticeAudio } from './audio/runtime';
import type { AudioWindow } from './audio/types';
import { stopPracticeInputStreams } from './runtime/audio';
import { installPracticeLearning } from './runtime/learning';
import { installPracticeCurriculum } from './runtime/curriculum';
import { installPracticeGrades } from './runtime/grades';
import { installPracticeReading } from './runtime/reading';
import { installPracticeCards } from './runtime/cards';
import { installPracticeVerbs } from './runtime/verbs';
import { installPracticeArticulation } from './runtime/articulation';
import { installArticulationLessons } from './runtime/articulationLessons';
import { installVowelPractice } from './runtime/vowels';
import { installVoiceModes } from './runtime/voiceModes';
import { installVoicePresence } from './runtime/voicePresence';

import { installTrainPractice } from './runtime/train';
import { installFrogPractice } from './runtime/frog';
import { installRepeatRhythm } from './runtime/repeatRhythm';
import { installOneBreath } from './runtime/oneBreath';
import { openGradeLink } from './runtime/gradeLink';
import { trainModel } from './train/modelRuntime';
import { PracticeShell } from './PracticeShell';
import './shell.css';
import './theme/sound-theme.css';
import './theme/viewport-fit.css';
import './theme/edu-tokens.css';
import './exercise/exercise.css';
import { installLocale } from './locale/store';
import { installAccessibility } from './settings/accessibility';
import './settings/accessibility.css';

void initializeNativeUpdates();
installLocale();
installAccessibility();

const container = document.getElementById('practiceRoot');
if (!container) throw new Error('Practice root is missing');
const root = createRoot(container);
flushSync(() => root.render(<PracticeShell />));

// Register navigation before services attach their lifecycle hooks.
const navigator = installPracticeNavigation(window, document);
const audio = installPracticeAudio(window as AudioWindow, document, navigator, () => stopPracticeInputStreams(window as AudioWindow));
const grades = installPracticeGrades(navigator);
const articulation = installPracticeArticulation(navigator, grades.store, audio);
const articulationLessons = installArticulationLessons(navigator, grades.store, audio.stopContentPlayback);
const vowels = installVowelPractice(navigator, grades.store, audio.stopContentPlayback);
const voiceModes = installVoiceModes(navigator, grades.store, audio.stopContentPlayback);
const voicePresence = installVoicePresence(navigator, grades.store, audio);
const reading = installPracticeReading(navigator, grades.store);
const train = installTrainPractice(navigator, grades.store, trainModel, reading.alphabet, audio.stopAllAppAudio);
const frog = installFrogPractice(navigator, grades.store);
const repeatRhythm = installRepeatRhythm(navigator, grades.store, audio.stopAllAppAudio);
const textRecording = installTextRecording(navigator, grades.store, audio.stopAllAppAudio);
const choiceExercises = installChoiceExercises(navigator);
const oneBreath = installOneBreath(navigator, grades.store);
const cards = installPracticeCards(navigator, grades.store, audio.stopContentPlayback);
const verbs = installPracticeVerbs(navigator, grades.store, audio.stopContentPlayback);
const learning = installPracticeLearning(navigator);
const curriculum = installPracticeCurriculum(navigator, { grades, openSyllables: reading.openSyllables });
const releaseRewards = installRewards(navigator);
openGradeLink(navigator);

// The shell creates the portal hosts; all screen content shares this React root.
const topControlsRoot = document.getElementById('practiceTopControlsRoot');
if (!topControlsRoot) throw new Error('Practice shell roots are missing');
flushSync(() => root.render(
  <><PracticeShell navigator={navigator} />
  <NavigationContext.Provider value={navigator}>
    <PracticeApp topControlsRoot={topControlsRoot} learning={learning} curriculum={curriculum.store} grades={grades} reading={reading} cards={cards} verbs={verbs.store} articulation={articulation.store} articulationLessons={articulationLessons.store} vowels={vowels.store} voiceModes={voiceModes.store} voicePresence={voicePresence} train={train.store} frog={frog} repeatRhythm={repeatRhythm.store} oneBreath={oneBreath.store} textRecording={textRecording.store} choiceExercises={choiceExercises.store} />
  </NavigationContext.Provider></>,
));

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    root.unmount();
    releaseRewards();
    articulation.dispose();
    articulationLessons.dispose();
    vowels.dispose();
    voiceModes.dispose();
    voicePresence.dispose();
    train.dispose();
    frog.dispose();
    repeatRhythm.dispose();
    oneBreath.dispose();
    textRecording.dispose();
    choiceExercises.dispose();
    grades.dispose();
    reading.dispose();
    cards.dispose();
    verbs.dispose();
    learning.dispose();
    curriculum.dispose();
    audio.dispose();
  });
}
