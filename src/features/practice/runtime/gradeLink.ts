import type { ScreenNavigator } from '../navigation/screenNavigator';
import { setPracticeLocale } from './bridge';

const menus = new Map([['0-1', 'grade0Menu'], ['2', 'grade2Menu'], ['3', 'grade3Menu'], ['4', 'grade4Menu']]);

/** Opens a class menu from a link such as `/?grade=0-1&lang=ru`. An unknown class leaves the menu as it was. */
export function openGradeLink(navigator: ScreenNavigator, search = window.location.search) {
  const params = new URLSearchParams(search), menu = menus.get(params.get('grade') ?? ''), lang = params.get('lang');
  if (!menu) return;
  if (lang === 'kk' || lang === 'ru') setPracticeLocale(lang);
  navigator.navigate(menu);
}
