import type { AudioWindow, TtsClient, TtsOptions, TtsResult } from './types';

function positive(value: unknown, fallback: number) { const number = Number(value); return Number.isFinite(number) && number > 0 ? number : fallback; }
function abortable<T>(pending: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => reject(new DOMException('Cancelled', 'AbortError'));
    if (signal.aborted) { void pending.catch(() => {}); abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    pending.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}
interface Session { controller: AbortController; audio: HTMLAudioElement | null; cleanup?: () => void }
const cancelled: TtsResult = { ok: false, reason: 'cancelled' };

/** Speaks text with the recordings bundled in the kk/ru voice maps. There is no server synthesis. */
export function createTtsClient(app: AudioWindow): TtsClient {
  let session: Session | null = null;
  let audioEl: HTMLAudioElement | null = null;
  let disposed = false;
  function ensureAudioEl() { if (!audioEl) { audioEl = new app.Audio(); audioEl.preload = 'auto'; } return audioEl; }
  function stop() {
    const previous = session; session = null;
    if (!previous) return;
    previous.controller.abort(); previous.cleanup?.();
    if (previous.audio) { try { previous.audio.pause(); previous.audio.currentTime = 0; } catch { /* Already stopped. */ } }
  }
  function langDefault() {
    if (app.getProfileSpeechLang) return app.getProfileSpeechLang();
    try { return (app.localStorage.getItem('profileLang') || app.localStorage.getItem('locale')) === 'ru' ? 'ru-RU' : 'kk-KZ'; }
    catch { return 'kk-KZ'; }
  }
  async function play(path: string, options: TtsOptions, current: Session): Promise<TtsResult> {
    const signal = current.controller.signal;
    if (signal.aborted || session !== current) return cancelled;
    const audio = ensureAudioEl(); current.audio = audio;
    audio.src = path; audio.preload = 'auto'; audio.playbackRate = positive(options.playbackRate, 1);
    audio.volume = Number.isFinite(Number(options.volume)) ? Math.min(1, Math.max(0, Number(options.volume))) : 1;
    let finish!: (value: 'ended' | 'cancelled' | 'error') => void;
    const completed = new Promise<'ended' | 'cancelled' | 'error'>(resolve => { finish = resolve; });
    const cleanup = () => {
      audio.removeEventListener('ended', ended); audio.removeEventListener('pause', paused); audio.removeEventListener('error', failed);
      signal.removeEventListener('abort', aborted); current.cleanup = undefined;
    };
    const ended = () => {
      cleanup(); finish('ended');
      if (!signal.aborted && session === current) options.onEnd?.(audio);
    };
    const paused = () => { if (audio.paused && !audio.ended) { cleanup(); finish('cancelled'); } };
    const failed = () => { cleanup(); finish('error'); };
    const aborted = () => { cleanup(); finish('cancelled'); };
    current.cleanup = cleanup;
    audio.addEventListener('ended', ended); audio.addEventListener('pause', paused); audio.addEventListener('error', failed);
    signal.addEventListener('abort', aborted, { once: true });
    try {
      options.onReady?.(audio);
      if (signal.aborted || session !== current) return cancelled;
      await abortable(audio.play(), signal);
      if (options.waitUntilEnd) {
        const result = await completed;
        if (result === 'cancelled') return cancelled;
        if (result === 'error') throw new Error('Audio playback failed.');
      }
      if (signal.aborted || session !== current) return cancelled;
      return { ok: true, audioEl: audio, static: true, path };
    } catch (error) { cleanup(); throw error; }
  }
  async function speakText(text: string, lang = langDefault(), options: TtsOptions = {}): Promise<TtsResult> {
    const trimmed = String(text || '').trim();
    if (!trimmed) return { ok: false, reason: 'empty' };
    stop(); if (disposed) return cancelled;
    const path = app.getKkHumanVoiceoverAudioPath?.(trimmed, lang) || app.getRuVoiceoverAudioPath?.(trimmed, lang, { exactMatch: options.exactMatch }) || '';
    if (!path) return { ok: false, reason: 'not_recorded' };
    // Separate elements prevent late events from an older utterance reaching a new one.
    audioEl = null;
    const current: Session = { controller: new AbortController(), audio: null }; session = current;
    try {
      return await play(path, options, current);
    } catch (error) {
      if (current.controller.signal.aborted || session !== current) return cancelled;
      return { ok: false, reason: 'static_audio_failed', details: error instanceof Error ? error.message : String(error) };
    }
  }
  return { ensureAudioEl, ownsAudio: audio => session?.audio === audio, speakText, stop, dispose() { stop(); disposed = true; audioEl = null; } };
}
