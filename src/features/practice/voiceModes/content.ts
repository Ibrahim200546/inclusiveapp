import type { Locale } from '../learning/content';

type Text = Record<Locale, string>;
export const voiceModes = {
  tap: { grid: 'dtp-cards', icon: '📢', animation: 'dv-shake', folder: 'loud', suffix: 'дауыстап',
    title: { kk: 'Дауыстап', ru: 'Громко' },
    instruction: { kk: 'Дауыстап айт — қатты, батыл дауыспен!', ru: 'Скажите громко — сильным и уверенным голосом!' } },
  zhay: { grid: 'zhay-cards', icon: '🗣️', animation: 'dv-pulse', folder: 'normal', suffix: 'жай',
    title: { kk: 'Жай', ru: 'Обычно' },
    instruction: { kk: 'Жай айт — қалыпты, мысалы телефонда!', ru: 'Скажите обычным голосом, как по телефону!' } },
  sybyr: { grid: 'sybyr-cards', icon: '🤫', animation: 'dv-float', folder: 'whisper', suffix: 'сыбырлап',
    title: { kk: 'Сыбырлап', ru: 'Шёпотом' },
    instruction: { kk: 'Сыбырлап айт — тым ақырын, бірақ анық!', ru: 'Скажите шепотом — тихо, но четко!' } },
} as const;
export type VoiceMode = keyof typeof voiceModes;
export const voiceModeScreen = 'g0DauyspTask1';

export const voiceAnimals = [
  { id: 'bear', sound: 'Топ-топ',
    name: { kk: 'Аю', ru: 'Медведь' }, phrase: { kk: 'Аю — топ-топ', ru: 'Медведь — топ-топ' } },
  { id: 'cat', sound: 'Мяу-мяу',
    name: { kk: 'Мысық', ru: 'Кошка' }, phrase: { kk: 'Мысық — мияу', ru: 'Кошка — мяу' } },
  { id: 'frog', sound: 'Бак-бак',
    name: { kk: 'Бақа', ru: 'Лягушка' }, phrase: { kk: 'Бақа — бақ-бақ', ru: 'Лягушка — ква-ква' } },
  { id: 'dog', sound: 'Аф-аф',
    name: { kk: 'Ит', ru: 'Собака' }, phrase: { kk: 'Ит — Аф-Аф', ru: 'Собака — гав-гав' } },
] as const satisfies readonly { id: string; sound: string; name: Text; phrase: Text }[];
export type VoiceAnimal = typeof voiceAnimals[number]['id'];
export function voiceRecording(mode: VoiceMode, animal: typeof voiceAnimals[number]) {
  const { folder, suffix } = voiceModes[mode];
  return `/original/sounds/${folder}/${animal.sound} ${suffix}.mp4`;
}
export const voicePicture = (mode: VoiceMode, animal: VoiceAnimal) => `/original/assets/voice-animals/${animal}-${voiceModes[mode].folder}.png?v=5`;

export const voiceModeCopy = {
  kk: { title: 'Дауыстап, жай, сыбырлап', modes: 'Дауыс күші', subtitle: 'Дауыс күшін таңдап, жануарлардың дыбысын қайтала!', listen: 'Тыңда', stop: 'Тоқтату', back: 'Артқа', idle: 'Карточканы тыңдап, дыбысты қайталаңыз.',
    playing: 'Тыңдалуда…', finished: 'Енді дыбысты қайталаңыз!', error: 'Дыбыс ойнатылмады. Қайта тыңдап көріңіз.', interrupted: 'Дыбыс тоқтатылды. Қайта тыңдауға болады.' },
  ru: { title: 'Громко, обычно, шёпотом', modes: 'Сила голоса', subtitle: 'Выбери силу голоса и повтори звуки животных!', listen: 'Слушать', stop: 'Остановить', back: 'Назад', idle: 'Послушайте карточку и повторите звук.',
    playing: 'Идёт прослушивание…', finished: 'Теперь повторите звук!', error: 'Не удалось воспроизвести звук. Попробуйте ещё раз.', interrupted: 'Звук остановлен. Можно послушать ещё раз.' },
} as const;
