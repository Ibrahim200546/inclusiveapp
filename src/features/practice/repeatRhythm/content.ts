import type { Locale } from '../learning/content';

export type RhythmPad = 0 | 1 | 2 | 3;
export interface RhythmBeat { time: number; pad: RhythmPad }
export const rhythmPads = [
  { radius: '50%', icon: '🥁', color: '#aed3ec', border: '#5b94bf', vibration: [25] },
  { radius: '24%', icon: '👏', color: '#ffe49d', border: '#d4aa3c', vibration: [15, 30, 15] },
  { radius: '50% 14% 50% 14%', icon: '🔔', color: '#b1e2c7', border: '#4ea67c', vibration: [45] },
  { radius: '50% 50% 18% 18%', icon: '👣', color: '#dfcff3', border: '#9378c4', vibration: [20, 25, 20] },
];
export const rhythmLevels = [{ beats: 3, instruments: 1 }, { beats: 4, instruments: 2 }, { beats: 4, instruments: 3 }, { beats: 5, instruments: 4 }, { beats: 6, instruments: 4 }];
export const rhythmGaps = [450, 600, 750, 900];
export const rhythmRounds = 3;
export const freeSpan = 6000;
export const rhythmSignature = (beats: RhythmBeat[]) => beats.map(beat => `${beat.time}:${beat.pad}`).join();
export const rhythmSpan = (beats: RhythmBeat[]) => (beats.at(-1)?.time ?? 0) + 500;
export const usedRhythmPads = (beats: RhythmBeat[]): RhythmPad[] => [...new Set(beats.map(beat => beat.pad))].sort();

export function makeRhythm(level: number, recent: string[] = [], random = Math.random): RhythmBeat[] {
  const config = rhythmLevels[level];
  if (!config) throw new Error('Unknown rhythm level');
  const pick = <T,>(items: T[]) => items[Math.floor(random() * items.length)];
  const shuffle = <T,>(items: T[]) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  };
  let pattern: RhythmBeat[] = [];
  for (let attempt = 0; attempt < 30; attempt++) {
    const pool = shuffle<RhythmPad>([0, 1, 2, 3]).slice(0, config.instruments), sequence = [...pool];
    while (sequence.length < config.beats) sequence.push(pick(pool));
    let time = 0;
    pattern = shuffle(sequence).map((pad, index) => ({ time: time += index ? pick(rhythmGaps) : 0, pad }));
    if (!recent.includes(rhythmSignature(pattern))) break;
  }
  return pattern;
}

const gapLimit = rhythmGaps[rhythmGaps.length - 1];
/** A saved rhythm is played again only when it is whole. Records keep the original `[time, pad]` form. */
export function readRhythm(value: unknown, level: number): RhythmBeat[] | null {
  if (!Array.isArray(value) || value.length !== rhythmLevels[level]?.beats) return null;
  const valid = value.every((beat, index) => Array.isArray(beat) && Number.isFinite(beat[0]) && Number.isInteger(beat[1]) && beat[1] >= 0 && beat[1] < rhythmPads.length
    && (index ? beat[0] > value[index - 1][0] && beat[0] - value[index - 1][0] <= gapLimit : beat[0] === 0));
  return valid ? value.map(([time, pad]) => ({ time, pad })) : null;
}
export const writeRhythm = (beats: RhythmBeat[]) => beats.map(beat => [beat.time, beat.pad]);

export function judgeRhythm(pattern: RhythmBeat[], taps: RhythmBeat[]) {
  const matches = taps.map((tap, index) => {
    if (!pattern[index] || tap.pad !== pattern[index].pad) return false;
    if (!index) return true;
    const want = pattern[index].time - pattern[index - 1].time, got = tap.time - taps[index - 1].time;
    return Math.abs(got - want) <= Math.max(320, want * .5);
  });
  return { matches, success: pattern.length > 0 && taps.length === pattern.length && matches.every(Boolean) };
}

const copy = {
  kk: { title: 'Ырғақты қайталау', levels: 'Деңгейлер', replay: 'Қайта тыңдау', listen: 'Тыңда', free: 'Еркін ойын', level: (n: number) => `${n}-деңгей`,
    idle: 'Үлкен батырманы бас', starting: 'Дыбысты дайындау…', playing: 'Тыңда', repeat: 'Енді сен', success: 'Жарайсың!', retry: 'Қате', again: 'Сол ырғақты тағы бір рет тыңда да, қайтала.',
    pads: ['Дүң', 'Шап', 'Дың', 'Топ'], sample: 'Үлгі', answer: 'Сенің ырғағың', back: 'Артқа',
    hint: 'Ырғақты тыңда, сосын батырмаларды басып қайтала.', silent: 'Дыбыс қолжетімсіз. Түстер мен белгілер бойынша қайтала.',
    done: 'Аяқталды', freeHint: 'Батырмаларды өз ырғағыңмен бас.', tip: 'Үлгіні қайта тыңдауға болады.', locked: 'Алдымен ырғақты тыңда, сонда батырмалар ашылады.', freeTip: 'Мұнда қате болмайды.', solved: (n: number) => `Орындалды: ${n} / 3`,
  },
  ru: { title: 'Повтори ритм', levels: 'Уровни', replay: 'Послушать ещё раз', listen: 'Слушай', free: 'Свободная игра', level: (n: number) => `Уровень ${n}`,
    idle: 'Нажми большую кнопку', starting: 'Подготовка звука…', playing: 'Слушай', repeat: 'Теперь ты', success: 'Молодец!', retry: 'Ошибка', again: 'Послушай этот ритм ещё раз и повтори.',
    pads: ['Бум', 'Хлоп', 'Динь', 'Топ'], sample: 'Образец', answer: 'Твой ритм', back: 'Назад',
    hint: 'Послушай ритм и повтори его на кнопках.', silent: 'Звук недоступен. Повторяй по цветам и значкам.',
    done: 'Завершён', freeHint: 'Нажимай на кнопки в своём ритме.', tip: 'Образец можно послушать ещё раз.', locked: 'Сначала послушай ритм, и кнопки откроются.', freeTip: 'Здесь не бывает ошибок.', solved: (n: number) => `Выполнено: ${n} из 3`,
  },
};
export const rhythmCopy = (locale: Locale) => copy[locale];
