import './ru-voiceover-map.js';
import './kk-human-voice-map.js';
import './lesson-voice-map.js';
import curriculum from './curriculum.json';
import audioPreload from './audioPreload.json';
import { soundLibrary } from './soundLibrary';
// Public compatibility entry points expose services/data only; React owns all UI.
Object.assign(window, { CorexCurriculumContent: curriculum, CorexGradeSounds: soundLibrary, APP_AUDIO_PRELOAD_MANIFEST: audioPreload });
