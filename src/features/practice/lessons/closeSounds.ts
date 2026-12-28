/** Thirty-one pairs of close sounds of the Kazakh language: vowels first, then consonants. */
export const soundPairs = 'а о,а ә,а э,о у,о ө,у ү,ұ у,ұ ү,ө ү,ы і,і и,ы и,и е,э е,м п,н т,л н,р л,т л,п б,п ф,с з,ш ж,д т,ч ш,щ ш,к қ,х һ,г ғ,қ х,қ һ'
  .split(',').map(pair => pair.split(' ') as [string, string]);
export const vowelPairs = 14;
export const pairGroups = [
  { labels: ['Дауысты дыбыстар', 'Гласные звуки'], from: 0, to: vowelPairs },
  { labels: ['Дауыссыз дыбыстар · I', 'Согласные звуки · I'], from: vowelPairs, to: 23 },
  { labels: ['Дауыссыз дыбыстар · II', 'Согласные звуки · II'], from: 23, to: soundPairs.length },
] as const;
export type SoundKind = 'hard' | 'soft' | 'special' | 'voiced' | 'voiceless';
export function soundKind(letter: string, vowel: boolean): SoundKind {
  if (vowel) return 'аоұы'.includes(letter) ? 'hard' : 'әөүіе'.includes(letter) ? 'soft' : 'special';
  return 'бзждгғмнлр'.includes(letter) ? 'voiced' : 'voiceless';
}
export const soundHints: Record<SoundKind, [string, string]> = {
  hard: ['Жуан дыбыс: тіл артқа тартылады', 'Твёрдый гласный: язык отодвигается назад'],
  soft: ['Жіңішке дыбыс: тіл ілгері, езу тартылады', 'Мягкий гласный: язык вперёд, губы растягиваются'],
  special: ['Ерекше дыбыс: айнаға қарап қайтала', 'Особый звук: повтори, глядя в зеркало'],
  voiced: ['Үнді дыбыс: қолды мойынға қой — діріл сезіледі', 'Звонкий звук: положи руку на шею — чувствуется дрожь'],
  voiceless: ['Үнсіз дыбыс: мойында діріл жоқ', 'Глухой звук: дрожи на шее нет'],
};
export const quizRounds = 4;
