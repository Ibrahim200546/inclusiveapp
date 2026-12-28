export interface TtsOptions {
  playbackRate?: number; volume?: number; waitUntilEnd?: boolean;
  /** Use only a complete-text recording, never a partial match. */
  exactMatch?: boolean;
  onReady?: (audio: HTMLAudioElement) => void; onEnd?: (audio: HTMLAudioElement) => void;
}
export type TtsResult = { ok: true; audioEl: HTMLAudioElement; static?: boolean; path?: string }
  | { ok: false; reason: 'empty' | 'cancelled' | 'not_recorded' | 'static_audio_failed'; details?: string; status?: number };
export interface TtsClient {
  ensureAudioEl(): HTMLAudioElement;
  ownsAudio(audio: HTMLAudioElement): boolean;
  speakText(text: string, lang?: string, options?: TtsOptions): Promise<TtsResult>;
  stop(): void;
  dispose(): void;
}
export type PreloadEntry = string | { src?: string; bytes?: number };
export interface AudioPreloader {
  preload(srcs: PreloadEntry | PreloadEntry[], options?: { priority?: number }): void;
  schedule(src: string, priority?: number): void;
  start(): void;
  stats(): { queued: number; loading: number; warmed: number; failed: number };
  dispose(): void;
}
export interface StopAudioOptions { includeEffects?: boolean }
export type AudioWindow = Window & typeof globalThis & {
  appTts?: TtsClient;
  appAudioPreloader?: AudioPreloader;
  APP_AUDIO_PRELOAD_MANIFEST?: PreloadEntry[];
  getProfileLang?: () => string;
  getProfileSpeechLang?: () => string;
  getRuVoiceoverAudioPath?: (text: string, lang: string, options?: { exactMatch?: boolean }) => string;
  getKkHumanVoiceoverAudioPath?: (text: string, lang: string) => string;
  stopReading?: () => void;
  stopVoiceGame?: () => void;
  stopTrainCapture?: () => void;
  stopArticulationPractice?: () => void;
  stopVowelPractice?: () => void;
  stopVoiceModes?: () => void;
  stopVoicePresence?: () => void;
  stopRepeatRhythm?: () => void;
  stopChoicePractice?: () => void;
  stopChoiceSynthesis?: () => void;
  stopContentPlayback?: () => void;
  webkitAudioContext?: typeof AudioContext;
  __inclusiveAudioWarmupCtx?: AudioContext;
};
export function isEffectMedia(media: HTMLAudioElement) {
  const id = (media.id || '').toLowerCase();
  const src = (media.currentSrc || media.src || '').toLowerCase();
  return /click|success|error|clap/.test(id) || /(?:click|success|error|clap)\.mp3/.test(src);
}
