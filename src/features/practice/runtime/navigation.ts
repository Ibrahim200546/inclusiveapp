import { createScreenNavigator, type NavigationHook, type ScreenNavigator } from '../navigation/screenNavigator';
import { flushSync } from 'react-dom';
import { resolveScreen } from '../menus/screens';

/** Public navigation compatibility API. The React shell owns screen visibility;
 * services register cancellation and initialization hooks on the navigator. */
interface HookQueue {
  push(...hooks: NavigationHook[]): number;
}

type NavigationWindow = Window & {
  practiceNavigationHooks?: NavigationHook[] | HookQueue;
  showScreen?: (screenId: string) => void;
};

export function installPracticeNavigation(win: Window, root: Document): ScreenNavigator {
  const target = win as NavigationWindow;
  const navigator = createScreenNavigator(root, { commit: flushSync, resolve: resolveScreen });
  const pending = target.practiceNavigationHooks;
  target.practiceNavigationHooks = {
    push(...hooks) {
      hooks.forEach(hook => navigator.register(hook));
      return hooks.length;
    },
  };
  if (Array.isArray(pending)) pending.forEach(hook => navigator.register(hook));

  Object.defineProperty(target, 'showScreen', {
    configurable: true,
    enumerable: true,
    get: () => navigator.navigate,
    set() {
      throw new Error('showScreen is owned by practice navigation; register a hook in practiceNavigationHooks instead');
    },
  });
  return navigator;
}
