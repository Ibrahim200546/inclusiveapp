import { describe, expect, it } from 'vitest';
import { plainTitle, splitLabel } from './text';
import { exercises } from '../choiceExercises/content';

describe('exercise frame texts', () => {
  it('separates pictures from names', () => {
    expect(splitLabel('🚂 Пойыз')).toEqual({ picture: '🚂', caption: 'Пойыз' });
    expect(splitLabel('ᐳ Артық')).toEqual({ picture: 'ᐳ', caption: 'Артық' });
    expect(splitLabel('1 буын')).toEqual({ picture: '1', caption: 'буын' });
    for (const label of ['С', '5', 'Иә', 'Қызыл телпек']) expect(splitLabel(label)).toEqual({ caption: label });
  });
  it('keeps every title and answer readable without its emoji', () => {
    expect(plainTitle('🔤 С-Ш, З-Ж айыру')).toBe('С-Ш, З-Ж айыру');
    for (const exercise of Object.values(exercises)) {
      for (const title of exercise.title) expect(plainTitle(title)).toMatch(/^[\p{L}\p{N}«]/u);
      for (const choice of exercise.choices) for (const label of choice.labels) expect(splitLabel(label).caption).not.toBe('');
    }
  });
});
