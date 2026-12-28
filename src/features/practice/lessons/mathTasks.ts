export interface MathExample { task: string; answer: number; wrong: number[] }
export const mathExamples: MathExample[] = [
  { task: '2 + 2', answer: 4, wrong: [3, 5, 8] }, { task: '5 + 3', answer: 8, wrong: [7, 9, 6] },
  { task: '9 − 4', answer: 5, wrong: [4, 6, 3] }, { task: '3 × 2', answer: 6, wrong: [5, 8, 9] },
  { task: '7 + 6', answer: 13, wrong: [12, 14, 11] }, { task: '10 − 7', answer: 3, wrong: [2, 4, 7] },
  { task: '4 × 4', answer: 16, wrong: [8, 12, 20] }, { task: '15 − 8', answer: 7, wrong: [6, 8, 9] },
  { task: '6 + 9', answer: 15, wrong: [14, 16, 13] }, { task: '20 ÷ 4', answer: 5, wrong: [4, 6, 16] },
];
export const tryAgain: [string, string][] = [
  ['Қате! Қайтадан көр.', 'Ошибка! Попробуй ещё раз.'],
  ['Дұрыс емес, тағы бір рет байқап көр!', 'Неверно, попробуй ещё раз!'],
  ['Жақындап қалдың, басқа карточканы таңда!', 'Уже близко, выбери другую карточку!'],
  ['Ойланып көр де, қайталап жібер.', 'Подумай и попробуй снова.'],
];
