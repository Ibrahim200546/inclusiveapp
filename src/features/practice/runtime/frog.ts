import { createFrogAnimation } from '../frog/animation';
import { createFrogStore } from '../frog/store';
import type { GradeStore } from '../menus/gradeStore';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { getPracticeLocale, subscribeToPracticeLocale } from './bridge';

export function installFrogPractice(navigator: ScreenNavigator, grades: GradeStore, app = window) {
  const animation = createFrogAnimation(app);
  const store = createFrogStore({ motion: animation,
    identity: () => ({ locale: getPracticeLocale(), grade: grades.getSnapshot().current, learner: null }),
  });
  const releaseNavigation = navigator.register({ name: 'react-frog', leave: store.close,
    enter({ to }) { if (to === 'g0TaskFrog') store.open(); },
  });
  const releaseLocale = subscribeToPracticeLocale(store.syncIdentity), releaseGrade = grades.subscribe(store.syncIdentity);
  const hidden = () => { if (app.document.hidden) store.pause(); };
  app.document.addEventListener('visibilitychange', hidden); app.addEventListener('pagehide', store.pause);
  return { store, animation, dispose() {
    releaseNavigation(); releaseLocale(); releaseGrade(); store.dispose(); animation.dispose();
    app.document.removeEventListener('visibilitychange', hidden); app.removeEventListener('pagehide', store.pause);
  } };
}
export type FrogRuntime = ReturnType<typeof installFrogPractice>;
