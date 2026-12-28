import { createAudioPreloader } from './preloader';
import { createMediaCoordinator } from './mediaCoordinator';
import { createTtsClient } from './ttsClient';
import type { AudioWindow, StopAudioOptions } from './types';
import type { ScreenNavigator } from '../navigation/screenNavigator';

const voiceoverSelector = 'button, [role="button"]';
const interactive = 'button, a[href], summary, input:not([type="hidden"]), select, [role="button"], [role="tab"], .sb-card, .verb-drop-slot';
const voiceoverSkip = '[data-no-ru-voiceover], .profile-lang-btn, .theme-toggle, .center-circle, [data-reading-audio], [data-card-audio], .voice-btn, .verb-picto-card, .spatial-audio-trigger, .rhythm-practice';
function attempt(action: () => unknown) { try { action(); } catch { /* One source failure must not prevent other audio from stopping. */ } }

export function installPracticeAudio(app: AudioWindow, root: Document, navigator: ScreenNavigator, stopInputs: () => void) {
  const preloader = createAudioPreloader(app, root);
  const tts = createTtsClient(app);
  let voiceover: HTMLAudioElement | null = null;
  let disposed = false;
  function cancelSpeech() { attempt(() => app.speechSynthesis?.cancel()); }
  const media = createMediaCoordinator(app, root, {
    prepare(audio) { if (audio.currentSrc || audio.src) preloader.schedule(audio.currentSrc || audio.src, 0); },
    contentStarted(audio) {
      if (!tts.ownsAudio(audio)) tts.stop();
      attempt(() => app.stopChoiceSynthesis?.());
      attempt(() => app.stopVoicePresence?.()); attempt(() => app.stopTrainCapture?.()); attempt(() => app.stopRepeatRhythm?.()); cancelSpeech();
    },
  });
  function stopRemote() { tts.stop(); }
  function stopAllAppAudio({ includeEffects = true }: StopAudioOptions = {}) {
    stopRemote(); media.stop({ includeEffects }); cancelSpeech(); attempt(stopInputs); voiceover = null;
  }
  function stopContentPlayback() { stopRemote(); media.stop({ includeEffects: false }); cancelSpeech(); attempt(() => app.stopRepeatRhythm?.()); attempt(() => app.stopChoiceSynthesis?.()); voiceover = null; }
  function stopAllAudio() { stopRemote(); media.stop(); cancelSpeech(); attempt(() => app.stopRepeatRhythm?.()); attempt(() => app.stopChoiceSynthesis?.()); voiceover = null; }
  function playEffect(id: string) {
    const audio = root.getElementById(id);
    if (!(audio instanceof app.HTMLAudioElement)) return;
    attempt(() => { audio.currentTime = 0; }); void audio.play().catch(() => {});
  }
  function playVoiceover(event: MouseEvent) {
    let ru = false;
    try { ru = app.getProfileLang?.() === 'ru' || (app.localStorage.getItem('profileLang') || app.localStorage.getItem('locale')) === 'ru'; } catch { /* No persisted language. */ }
    if (!ru || !app.getRuVoiceoverAudioPath) return;
    const trigger = event.target instanceof app.Element ? event.target.closest(voiceoverSelector) : null;
    if (!trigger || trigger.closest(voiceoverSkip)) return;
    const raw = [trigger.getAttribute('data-ru-voiceover'), trigger.getAttribute('aria-label'), (trigger as HTMLElement).innerText || trigger.textContent || ''].filter(Boolean).join(' / ');
    const candidates = raw.split('/').map(part => part.replace(/\u200B|\u200C|\u200D|\uFE0E|\uFE0F/g, '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const path = candidates.map(candidate => app.getRuVoiceoverAudioPath!(candidate, 'ru-RU')).find(Boolean);
    if (!path) return;
    if (voiceover) attempt(() => { voiceover!.pause(); voiceover!.currentTime = 0; });
    voiceover = new app.Audio(path); voiceover.preload = 'auto'; void voiceover.play().catch(() => {});
  }
  /** One delegated effect for every control, so exercises never play their own click. */
  function playInteraction(event: MouseEvent) {
    const target = event.target instanceof app.Element ? event.target.closest(interactive) : null;
    if (!target || target.matches(':disabled') || target.closest('[aria-disabled="true"], [inert], .rhythm-pad') || !target.getClientRects().length) return;
    playEffect('clickSound');
  }
  const click = (event: MouseEvent) => { playInteraction(event); playVoiceover(event); };
  const hidden = () => { if (root.hidden) stopAllAppAudio(); };
  const leaving = () => stopAllAppAudio();
  root.addEventListener('click', click, true); root.addEventListener('visibilitychange', hidden);
  app.addEventListener('pagehide', leaving); app.addEventListener('beforeunload', leaving);
  const releaseNavigation = navigator.register({ name: 'app-audio', leave: () => stopAllAppAudio({ includeEffects: false }) });
  const globals: Record<string, unknown> = {
    appTts: tts, appAudioPreloader: preloader, trackAudio: media.track, stopAllAudio, stopAllAppAudio, stopContentPlayback,
    playClick: () => playEffect('clickSound'), playSuccess: () => playEffect('successSound'), playError: () => playEffect('errorSound'),
  };
  const previous = new Map<string, PropertyDescriptor | undefined>();
  Object.entries(globals).forEach(([name, value]) => {
    previous.set(name, Object.getOwnPropertyDescriptor(app, name)); Object.defineProperty(app, name, { value, configurable: true, writable: true });
  });
  previous.set('_activeAudios', Object.getOwnPropertyDescriptor(app, '_activeAudios'));
  Object.defineProperty(app, '_activeAudios', { get: () => media.active, configurable: true });
  return {
    media, tts, preloader, stopAllAppAudio, stopContentPlayback,
    dispose() {
      if (disposed) return; disposed = true;
      releaseNavigation(); root.removeEventListener('click', click, true); root.removeEventListener('visibilitychange', hidden);
      app.removeEventListener('pagehide', leaving); app.removeEventListener('beforeunload', leaving);
      stopAllAppAudio(); tts.dispose(); media.dispose(); preloader.dispose();
      previous.forEach((descriptor, name) => { if (descriptor) Object.defineProperty(app, name, descriptor); else Reflect.deleteProperty(app, name); });
    },
  };
}
