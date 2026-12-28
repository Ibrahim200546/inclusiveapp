import type { Choice } from './content';
import { createListeningPlayback } from '../learning/playback';
import type { AudioWindow } from '../audio/types';
export function createChoicePlayback(app = window as AudioWindow) {
  const files = createListeningPlayback(app, 8000);
  let cancel: (() => void) | undefined;
  const stopSynthesis = () => { cancel?.(); cancel = undefined; };
  const stop = () => { files.stop(); stopSynthesis(); };
  return { stop, stopSynthesis, async play(choice: Choice) {
    app.stopContentPlayback?.();
    stop();
    if (choice.src) return files.play({ id: choice.id, answer: choice.id, audio: choice.src }, 'kk');
    return new Promise<void>((resolve, reject) => {
      const Context = app.AudioContext || app.webkitAudioContext;
      if (!Context) { reject(new Error('Audio unavailable')); return; }
      const ctx = new Context();
      let settled = false, timer: number | undefined;
      const finish = (error?: Error) => {
        if (settled) return; settled = true; app.clearTimeout(timer); cancel = undefined;
        void ctx.close().catch(() => {}); if (error) reject(error); else resolve();
      };
      cancel = () => finish(new Error('Cancelled'));
      void ctx.resume().then(() => {
        if (settled) return;
        const seconds = choice.seconds ?? 1.5, gain = ctx.createGain();
        gain.gain.setValueAtTime(choice.gain ?? .7, ctx.currentTime);
        if (choice.direction) {
          const source = ctx.createBufferSource(), buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
          const data = buffer.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          source.buffer = buffer;
          const panner = ctx.createPanner(); panner.panningModel = 'HRTF';
          panner.positionX.value = choice.direction === 'left' ? -5 : choice.direction === 'right' ? 5 : 0;
          panner.positionZ.value = choice.direction === 'front' ? -5 : choice.direction === 'back' ? 5 : 0;
          gain.gain.exponentialRampToValueAtTime(.01, ctx.currentTime + seconds - .1);
          source.connect(panner).connect(gain).connect(ctx.destination); source.start();
        } else {
          const source = ctx.createOscillator(); source.frequency.value = 440;
          source.connect(gain).connect(ctx.destination); source.start(); source.stop(ctx.currentTime + seconds);
        }
        timer = app.setTimeout(() => finish(), (seconds + .1) * 1000);
      }).catch(error => finish(error));
    });
  } };
}
