import { expect, it, vi } from 'vitest';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { getPracticeLocale, setPracticeLocale } from './bridge';
import { openGradeLink } from './gradeLink';

it('opens the class from the link in the requested language', () => {
  const navigate = vi.fn(), navigator = { navigate } as unknown as ScreenNavigator;
  for (const search of ['', '?grade=5', '?grade=toString', '?lang=ru']) openGradeLink(navigator, search);
  expect(navigate).not.toHaveBeenCalled(); expect(getPracticeLocale()).toBe('kk');
  openGradeLink(navigator, '?grade=0-1&lang=ru'); expect(navigate).toHaveBeenLastCalledWith('grade0Menu'); expect(getPracticeLocale()).toBe('ru');
  openGradeLink(navigator, '?grade=4&lang=en'); expect(navigate).toHaveBeenLastCalledWith('grade4Menu'); expect(getPracticeLocale()).toBe('ru');
  setPracticeLocale('kk');
});
