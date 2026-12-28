import type { AudioWindow } from '../audio/types';

export type ClipResult = 'ended' | 'error' | 'cancelled';
/** Plays one clip and reports its position for the waveform. */
export function createClipPlayer(app: AudioWindow) {
  let cancel: (() => void) | null = null;
  const stop = () => cancel?.();
  return {
    stop,
    play(src: string, progress: (seconds: number, duration: number) => void) {
      stop();
      return new Promise<ClipResult>(resolve => {
        const audio = new app.Audio(src);
        let settled = false;
        const finish = (result: ClipResult) => {
          if (settled) return;
          settled = true; app.clearTimeout(timer);
          audio.removeEventListener('ended', ended); audio.removeEventListener('error', failed);
          audio.removeEventListener('pause', paused); audio.removeEventListener('timeupdate', moved);
          if (cancel === abort) cancel = null;
          if (result !== 'ended') audio.pause();
          resolve(result);
        };
        const ended = () => { progress(audio.duration, audio.duration); finish('ended'); };
        const failed = () => finish('error'), abort = () => finish('cancelled');
        const paused = () => { if (!audio.ended) failed(); };
        const moved = () => { if (audio.duration > 0) progress(audio.currentTime, audio.duration); };
        const timer = app.setTimeout(failed, 60_000);
        cancel = abort;
        audio.addEventListener('ended', ended); audio.addEventListener('error', failed);
        audio.addEventListener('pause', paused); audio.addEventListener('timeupdate', moved);
        try { void audio.play().then(() => { if (settled && !audio.ended) audio.pause(); }, failed); } catch { failed(); }
      });
    },
  };
}

export type ClipProblem = 'file' | 'duplicate' | 'duration' | 'silence';
const maxBytes = 12 * 1024 * 1024;

/** Checks teacher recordings on the device: size, 1–30 seconds, real sound, no repeated file. */
export async function findClipProblem(files: File[], app: AudioWindow, isCurrent: () => boolean): Promise<ClipProblem | null> {
  const Context = app.AudioContext || app.webkitAudioContext;
  if (!Context || files.some(file => !file.size || file.size > maxBytes)) return 'file';
  const decoder = new Context(), known = new Set<string>();
  try {
    for (const file of files) {
      if (!isCurrent()) return null;
      const bytes = await file.arrayBuffer();
      const print = new Uint8Array(await app.crypto.subtle.digest('SHA-256', bytes)).join();
      if (known.has(print)) return 'duplicate';
      known.add(print);
      const decoded = await decoder.decodeAudioData(bytes);
      if (!(decoded.duration >= 1 && decoded.duration <= 30)) return 'duration';
      if (!hasSound(decoded)) return 'silence';
    }
    return null;
  } catch { return 'file'; }
  finally { void decoder.close().catch(() => {}); }
}
/** The edges are skipped and only the swing counts, so clicks and a constant offset are not sound. */
export function hasSound(decoded: Pick<AudioBuffer, 'numberOfChannels' | 'sampleRate' | 'getChannelData'>) {
  for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
    const values = decoded.getChannelData(channel);
    const edge = Math.min(Math.floor(values.length / 10), Math.ceil(decoded.sampleRate * .02));
    let minimum = Infinity, maximum = -Infinity;
    for (let offset = edge; offset < values.length - edge; offset++) {
      minimum = Math.min(minimum, values[offset]); maximum = Math.max(maximum, values[offset]);
      if (maximum - minimum > 2 / 32768) return true;
    }
  }
  return false;
}
