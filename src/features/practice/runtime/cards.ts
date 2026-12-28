import type { AudioWindow } from '../audio/types';
import { createCardPlayback } from '../cards/playback';
import { createSentenceStore } from '../cards/sentenceStore';
import { createSpatialStore } from '../cards/spatialStore';
import type { GradeStore } from '../menus/gradeStore';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { getPracticeLocale, subscribeToPracticeLocale } from './bridge';

/** Navigation and identity are shared across the React exercises. */
export function installPracticeCards(navigator: ScreenNavigator, grades: GradeStore, stopContent: () => void, app = window as AudioWindow & { playError?(): void; playSuccess?(): void }) {
  const player = createCardPlayback(app, stopContent);
  const identity = () => ({ locale: getPracticeLocale(), grade: grades.getSnapshot().current, learner: null });
  const sentence = createSentenceStore(player, identity);
  const spatial = createSpatialStore(player, identity, result => {
    if (result === 'wrong') app.playError?.(); else app.playSuccess?.();
  });
  const releaseNavigation = navigator.register({
    name: 'react-cards',
    leave() { sentence.close(); spatial.close(); },
    enter({ to }) {
      if (to === 'sentenceBuilderScreen') sentence.start();
      if (to === 'grade0SpatialMatrixScreen') spatial.start();
    },
  });
  const sync = () => { sentence.syncIdentity(); spatial.syncIdentity(); };
  const releaseLocale = subscribeToPracticeLocale(sync), releaseGrade = grades.subscribe(sync);
  const stop = () => { sentence.stop(); spatial.stop(); };
  const hidden = () => { if (app.document.hidden) stop(); };
  app.addEventListener('pagehide', stop); app.document.addEventListener('visibilitychange', hidden);
  return { sentence, spatial, dispose() {
    releaseNavigation(); releaseLocale(); releaseGrade();
    app.removeEventListener('pagehide', stop); app.document.removeEventListener('visibilitychange', hidden);
    sentence.dispose(); spatial.dispose();
  } };
}
export type CardRuntime = ReturnType<typeof installPracticeCards>;
