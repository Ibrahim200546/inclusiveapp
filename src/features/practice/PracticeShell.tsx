import { useSyncExternalStore } from 'react';
import type { ScreenNavigator } from './navigation/screenNavigator';
const subscribe = () => () => {};
export function PracticeShell({ navigator }: { navigator?: ScreenNavigator }) {
 const active = useSyncExternalStore(navigator?.subscribe ?? subscribe, navigator?.getActiveScreen ?? (() => 'curriculumCatalog'));
 return <>
<audio id="clickSound" src="/original/sounds/click.mp3">
</audio>
<audio id="clapAudio" src="/original/sounds/clap.mp3">
</audio>
<audio id="successSound" src="/original/sounds/success.mp3">
</audio>
<audio id="errorSound" src="/original/sounds/error.mp3">
</audio>
<audio id="phoneSound" src="/original/sounds/Household sounds/phone.mp3">
</audio>
<audio id="clockSound" src="/original/sounds/Household sounds/clock.mp3">
</audio>
<audio id="bikeSound" src="/original/sounds/Household sounds/bike.mp3">
</audio>
<audio id="doorbellAudio" src="/original/sounds/home/doorbell.mp3">
</audio>
<audio id="schoolbellAudio" src="/original/sounds/home/school_bell.mp3">
</audio>
<audio id="carAudio" src="/original/sounds/transport/car.mp3">
</audio>
<audio id="planeAudio" src="/original/sounds/transport/plane.mp3">
</audio>
<audio id="trainAudio" src="/original/sounds/transport/train.mp3">
</audio>
<audio id="motorcycleAudio" src="/original/sounds/transport/motorcycle.mp3">
</audio>
<audio id="mathPlusAudio" src="/original/sounds/math/plus.mp3">
</audio>
<audio id="mathMinusAudio" src="/original/sounds/math/minus.mp3">
</audio>
<audio id="mathMoreAudio" src="/original/sounds/math/more.mp3">
</audio>
<audio id="mathLessAudio" src="/original/sounds/math/less.mp3">
</audio>
<audio id="fastRhythm" src="/original/sounds/rhythm/fast.mp3">
</audio>
<audio id="slowRhythm" src="/original/sounds/rhythm/slow.mp3">
</audio>
<audio id="mediumRhythm" src="/original/sounds/rhythm/slow.mp3">
</audio>
<audio id="drumSound" src="/original/sounds/rhythm/big_drum.mp3">
</audio>
<audio id="techTractorAudio" src="/original/sounds/technical/tractor.mp3">
</audio>
<audio id="techSawAudio" src="/original/sounds/technical/saw.mp3">
</audio>
<audio id="techSewingAudio" src="/original/sounds/technical/sewing_machine.mp3">
</audio>
<audio id="lowVoice" src="/original/sounds/voice frequency/woman mid.mp3">
</audio>
<audio id="midVoice" src="/original/sounds/voice frequency/woman mid.mp3">
</audio>
<audio id="highVoice" src="/original/sounds/voice frequency/baby high.mp3">
</audio>
<div id="practiceTopControlsRoot" style={{"display":"contents"}}>
</div>
<div className="container">
<div id="learningPracticeScreen" className={"screen" + (active === "learningPracticeScreen" ? " active" : "")} data-i18n-managed="true">
</div>
<section id="curriculumCatalog" className={"screen menu-screen" + (active === "curriculumCatalog" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="curriculumPractice" className={"screen curriculum-screen" + (active === "curriculumPractice" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="g0SentenceEkpin" className={"screen curriculum-screen" + (active === "g0SentenceEkpin" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="g2MathMisaldary" className={"screen curriculum-screen" + (active === "g2MathMisaldary" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="g0TaskDybysAzhyratu" className={"screen curriculum-screen" + (active === "g0TaskDybysAzhyratu" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="g2Punctuation" className={"screen curriculum-screen" + (active === "g2Punctuation" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="speechPyramids" className={"screen curriculum-screen" + (active === "speechPyramids" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="g3SingerVoices" className={"screen curriculum-screen" + (active === "g3SingerVoices" ? " active" : "")} data-i18n-managed="true">
</section>
<section id="g3FolkSongs" className={"screen curriculum-screen" + (active === "g3FolkSongs" ? " active" : "")} data-i18n-managed="true">
</section>
<div id="sentenceBuilderScreen" className={"screen" + (active === "sentenceBuilderScreen" ? " active" : "")} data-card-screen="sentence" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="grade0SpatialMatrixScreen" className={"screen" + (active === "grade0SpatialMatrixScreen" ? " active" : "")} data-card-screen="spatial" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0DauyspTask1" className={"screen" + (active === "g0DauyspTask1" ? " active" : "")} data-i18n-managed="true">
</div>
<section id="g0ArticulationLessons" className={"screen" + (active === "g0ArticulationLessons" ? " active" : "")} aria-labelledby="artModuleTitle" data-react-owned="true" data-i18n-managed="true">
</section>
<section id="g0QSoundAdventure" className={"screen" + (active === "g0QSoundAdventure" ? " active" : "")} aria-labelledby="artGameTitle" data-react-owned="true" data-i18n-managed="true">
</section>
<section id="g0AutumnStory" className={"screen" + (active === "g0AutumnStory" ? " active" : "")} aria-labelledby="artAutumnTitle" data-react-owned="true" data-i18n-managed="true">
</section>
<section id="g0DShakJattugu" className={"screen" + (active === "g0DShakJattugu" ? " active" : "")} aria-labelledby="vowelPracticeTitle">
</section>
<section id="g0DShakTapsyrma" className={"screen" + (active === "g0DShakTapsyrma" ? " active" : "")} aria-labelledby="vowelPracticeTitle">
</section>
<div id="g0TynysByTask" className={"screen" + (active === "g0TynysByTask" ? " active" : "")} data-reading-mode="split" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TynysByTask2" className={"screen" + (active === "g0TynysByTask2" ? " active" : "")} data-reading-mode="syllables" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TynysByTask3" className={"screen" + (active === "g0TynysByTask3" ? " active" : "")} data-reading-mode="words" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TynysByTask4" className={"screen" + (active === "g0TynysByTask4" ? " active" : "")} data-reading-mode="sentences" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="voicePresenceScreen" className={"screen" + (active === "voicePresenceScreen" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0Task1" className={"screen" + (active === "g0Task1" ? " active" : "")}>
</div>
<div id="g0Task2" className={"screen" + (active === "g0Task2" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TaskFrog" className={"screen" + (active === "g0TaskFrog" ? " active" : "")} data-frog-root="" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0Task3" className={"screen recognition-screen" + (active === "g0Task3" ? " active" : "")} data-category="instruments" data-i18n-managed="true">
</div>
<div id="g0Task4" className={"screen recognition-screen" + (active === "g0Task4" ? " active" : "")} data-category="animals" data-i18n-managed="true">
</div>
<div id="g0Task5" className={"screen" + (active === "g0Task5" ? " active" : "")} data-i18n-managed="true">
</div>
<div id="g0Task6" className={"screen recognition-screen" + (active === "g0Task6" ? " active" : "")} data-category="nature" data-i18n-managed="true">
</div>
<div id="g0Task8" className={"screen recognition-screen" + (active === "g0Task8" ? " active" : "")} data-category="transport" data-i18n-managed="true">
</div>
<div id="g0Task9" className={"screen recognition-screen" + (active === "g0Task9" ? " active" : "")} data-category="household" data-i18n-managed="true">
</div>
<div id="g0TaskRepeatRhythm" className={"screen" + (active === "g0TaskRepeatRhythm" ? " active" : "")} data-repeat-rhythm-root="" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TynysByOneBreath" className={"screen" + (active === "g0TynysByOneBreath" ? " active" : "")} data-one-breath-root="" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2Task1" className={"screen" + (active === "g2Task1" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TaskSyllables" className={"screen" + (active === "g0TaskSyllables" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2Task3" className={"screen" + (active === "g2Task3" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2Task4" className={"screen" + (active === "g2Task4" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2Task5" className={"screen" + (active === "g2Task5" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2Task6" className={"screen" + (active === "g2Task6" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2Task7" className={"screen" + (active === "g2Task7" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g2VerbModule" className={"screen" + (active === "g2VerbModule" ? " active" : "")} data-react-owned="true" data-i18n-managed="true" data-verb-screen="">
</div>
<div id="g3Task1" className={"screen" + (active === "g3Task1" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g3Task2" className={"screen" + (active === "g3Task2" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g3Task3" className={"screen" + (active === "g3Task3" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g3Task4" className={"screen" + (active === "g3Task4" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g3Task5" className={"screen" + (active === "g3Task5" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g3Task6" className={"screen" + (active === "g3Task6" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task1" className={"screen" + (active === "g4Task1" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task2" className={"screen" + (active === "g4Task2" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task3" className={"screen" + (active === "g4Task3" ? " active" : "")} data-text-recording-root="" data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task4" className={"screen" + (active === "g4Task4" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task5" className={"screen" + (active === "g4Task5" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task6" className={"screen" + (active === "g4Task6" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g4Task7" className={"screen" + (active === "g4Task7" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TaskWild" className={"screen recognition-screen" + (active === "g0TaskWild" ? " active" : "")} data-category="wild" data-i18n-managed="true">
</div>
<div id="g0TaskTech2" className={"screen recognition-screen" + (active === "g0TaskTech2" ? " active" : "")} data-category="technical" data-i18n-managed="true">
</div>
<div id="g0TaskTech4" className={"screen" + (active === "g0TaskTech4" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
<div id="g0TaskEmotion" className={"screen recognition-screen" + (active === "g0TaskEmotion" ? " active" : "")} data-category="emotion" data-i18n-managed="true">
</div>
<div id="g0ArticulationMap" className={"screen" + (active === "g0ArticulationMap" ? " active" : "")} data-react-owned="true" data-i18n-managed="true">
</div>
</div>
</>;
}
