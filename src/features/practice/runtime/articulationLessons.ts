import type { AudioWindow } from '../audio/types';
import { createCardPlayback } from '../cards/playback';
import { lessonScreens, type LessonScreen } from '../articulationLessons/content';
import { createLessonStore } from '../articulationLessons/store';
import type { GradeStore } from '../menus/gradeStore';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { getPracticeLocale, subscribeToPracticeLocale } from './bridge';

export function installArticulationLessons(navigator: ScreenNavigator, grades: GradeStore, stopContent: () => void,
  app = window as AudioWindow & { playSuccess?(): void; playError?(): void }) {
  const store = createLessonStore({
    identity: () => ({ locale: getPracticeLocale(), grade: grades.getSnapshot().current, learner: null }),
    player: createCardPlayback(app, stopContent, { exactMatch: true }),
    reward: () => app.playSuccess?.(), error: () => app.playError?.(),
  });
  const releaseNavigation = navigator.register({ name: 'react-articulation-lessons', leave: store.close,
    enter({ to }) { if (lessonScreens.includes(to)) store.start(to as LessonScreen); },
  });
  const releaseLocale = subscribeToPracticeLocale(store.syncIdentity), releaseGrade = grades.subscribe(store.syncIdentity);
  const hidden = () => { if (app.document.hidden) store.stop(); };
  app.document.addEventListener('visibilitychange', hidden);
  app.addEventListener('pagehide', store.stop);
  return { store, dispose() {
    releaseNavigation(); releaseLocale(); releaseGrade(); store.dispose();
    app.document.removeEventListener('visibilitychange', hidden); app.removeEventListener('pagehide', store.stop);
  } };
}
