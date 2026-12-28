import { afterEach, expect, it, vi } from 'vitest';
import { installPracticeAudio } from './runtime';
import { createScreenNavigator } from '../navigation/screenNavigator';
import type { AudioWindow } from './types';

const disposers: (() => void)[] = [];
afterEach(() => { disposers.splice(0).forEach(dispose => dispose()); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });

it('owns stopping on navigation and pagehide, then restores globals and subscriptions', async () => {
  document.body.innerHTML = '<div id="levelsScreen" class="screen active"></div><div id="lesson" class="screen"></div>';
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const native = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const cancel = vi.fn(); vi.stubGlobal('speechSynthesis', { cancel });
  const navigator = createScreenNavigator(document, { scrollToTop: vi.fn() }); const inputs = vi.fn();
  const originalAudio = window.Audio;
  const service = installPracticeAudio(window as AudioWindow, document, navigator, inputs); disposers.push(service.dispose);
  const media = new Audio('/lesson.mp3'); service.media.track(media); await media.play();
  navigator.navigate('lesson');
  expect(service.media.active).toHaveLength(0); expect(pause).toHaveBeenCalled(); expect(inputs).toHaveBeenCalledOnce();
  expect(cancel).toHaveBeenCalled();
  window.dispatchEvent(new Event('pagehide')); expect(inputs).toHaveBeenCalledTimes(2);
  service.dispose(); const calls = inputs.mock.calls.length;
  expect(window.Audio).toBe(originalAudio); expect(HTMLMediaElement.prototype.play).toBe(native);
  expect((window as AudioWindow).appTts).toBeUndefined();
  navigator.navigate('levelsScreen'); window.dispatchEvent(new Event('pagehide')); expect(inputs).toHaveBeenCalledTimes(calls);
});

it('cancels pending speech when another content recording starts', async () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(); vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const service = installPracticeAudio(window as AudioWindow, document, createScreenNavigator(document), vi.fn()); disposers.push(service.dispose);
  vi.stubGlobal('getKkHumanVoiceoverAudioPath', () => '/speech.mp3');
  const speaking = service.tts.speakText('Pending speech', 'kk-KZ', { waitUntilEnd: true });
  await new Audio('/lesson.mp3').play();
  expect(await speaking).toEqual({ ok: false, reason: 'cancelled' });
});

it('interrupts synthesized rhythm for content playback and explicit audio stops, but not click effects', async () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(); vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const stopRhythm = vi.fn(); vi.stubGlobal('stopRepeatRhythm', stopRhythm);
  const service = installPracticeAudio(window as AudioWindow, document, createScreenNavigator(document), vi.fn()); disposers.push(service.dispose);
  await new Audio('/click.mp3').play(); expect(stopRhythm).not.toHaveBeenCalled();
  await new Audio('/lesson.mp3').play(); expect(stopRhythm).toHaveBeenCalledTimes(1);
  service.stopContentPlayback(); expect(stopRhythm).toHaveBeenCalledTimes(2);
  (window as unknown as { stopAllAudio(): void }).stopAllAudio(); expect(stopRhythm).toHaveBeenCalledTimes(3);
});

it('does not name a card that opts out, because the name would cut off the question', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(); vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const service = installPracticeAudio(window as AudioWindow, document, createScreenNavigator(document), vi.fn()); disposers.push(service.dispose);
  vi.stubGlobal('getProfileLang', () => 'ru'); vi.stubGlobal('getRuVoiceoverAudioPath', () => '/name.mp3');
  document.body.innerHTML = '<button id="quiet" data-no-ru-voiceover="">Гитара</button><button id="named">Гитара</button>';
  document.getElementById('quiet')!.click(); expect(play).not.toHaveBeenCalled();
  document.getElementById('named')!.click(); expect(play).toHaveBeenCalledOnce();
});
