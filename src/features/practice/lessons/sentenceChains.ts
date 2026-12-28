/** Each sentence of a chain adds words to the previous one. */
export const sentenceChains = [
  ['Бала', 'Бала тепті', 'Бала доп тепті', 'Бала далада доп тепті', 'Бала далада жүгіріп доп тепті'],
  ['Қыз', 'Қыз оқиды', 'Қыз кітап оқиды', 'Қыз үйде кітап оқиды', 'Қыз үйде отырып кітап оқиды'],
  ['Мысық', 'Мысық ұйықтайды', 'Мысық диванда ұйықтайды', 'Мысық жұмсақ диванда ұйықтайды', 'Мысық жұмсақ диванда тәтті ұйықтайды'],
  ['Анам', 'Анам тамақ пісірді', 'Анам асүйде тамақ пісірді', 'Анам асүйде дәмді тамақ пісірді', 'Анам таңертең асүйде дәмді тамақ пісірді'],
  ['Құс', 'Құс ұшады', 'Құс аспанда ұшады', 'Құс биік аспанда ұшады', 'Құс биік аспанда қанатын қағып ұшады'],
  ['Ата', 'Ата отырады', 'Ата бақшада отырады', 'Ата бақшада газет оқып отырады', 'Ата таңертең бақшада газет оқып отырады'],
];
export type SpeechResult = 'ended' | 'error' | 'missing';

/** Reads a sentence with a Kazakh voice installed on the device; nothing is sent to a server. */
export function createLocalSpeech(app: Window & typeof globalThis) {
  let finishCurrent: ((result: SpeechResult | 'cancelled') => void) | null = null;
  function stop() { finishCurrent?.('cancelled'); }
  return {
    stop,
    speak(sentence: string) {
      stop();
      const synth = app.speechSynthesis;
      const voice = synth?.getVoices().find(item => /^kk(?:[-_]|$)/i.test(item.lang) && item.localService);
      return new Promise<SpeechResult | 'cancelled'>(resolve => {
        if (!voice || !app.SpeechSynthesisUtterance) { resolve('missing'); return; }
        const utterance = new app.SpeechSynthesisUtterance(sentence);
        utterance.voice = voice; utterance.lang = voice.lang; utterance.rate = .8;
        const finish = (result: SpeechResult | 'cancelled') => {
          if (finishCurrent !== finish) return;
          finishCurrent = null; app.clearTimeout(timer); utterance.onend = utterance.onerror = null;
          if (result !== 'ended') synth.cancel();
          resolve(result);
        };
        const timer = app.setTimeout(() => finish('error'), 15000);
        finishCurrent = finish;
        utterance.onend = () => finish('ended'); utterance.onerror = () => finish('error');
        try { synth.speak(utterance); } catch { finish('error'); }
      });
    },
  };
}
