import * as session from '../learning/session';
import { listeningObjectives, numbers, pairs, soundItems, type ListeningMode } from '../learning/content';
import { createListeningPlayback } from '../learning/playback';
import { createListeningStore, type SoundLibrary } from '../learning/listeningStore';
import { saveLearningProgress, type ProgressScope } from '../learning/progress';
import { getPracticeLocale, subscribeToPracticeLocale } from './bridge';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import type { AudioWindow } from '../audio/types';

type LearningWindow = AudioWindow & {
  CorexGradeSounds: SoundLibrary;
  CorexGrades?: { current: number };
  playError?(): void;
  CorexLearning?: unknown;
  practiceListening?: { open(mode: Exclude<ListeningMode, 'recognition'>): void; saveProgress(grade: number, context: string, objective: string, result: Record<string, unknown>, scope?: ProgressScope): boolean };
  playSuccess?(): void;
};

export function installPracticeLearning(navigator: ScreenNavigator, app = window as LearningWindow) {
  const previousLearning = app.CorexLearning, previousListening = app.practiceListening;
  app.CorexLearning = { ...session, numbers, pairs, soundItems, listeningObjectives };
  const save = (learner: string | null, grade: number, context: string, objective: string, result: Record<string, unknown>, scope?: ProgressScope) => {
    try { return saveLearningProgress(app.localStorage, learner, grade, context, objective, result, scope); } catch { return false; }
  };
  const store = createListeningStore({
    player: createListeningPlayback(app), sounds: app.CorexGradeSounds, getLocale: getPracticeLocale,
    getLearner: () => null, save, reward: () => app.playSuccess?.(),
    wrong: () => app.playError?.(),
  });
  app.practiceListening = {
    open(mode) {
      navigator.navigate('learningPracticeScreen');
      store.start({ host: 'learningPracticeScreen', mode, grade: app.CorexGrades?.current ?? 0 });
    },
    saveProgress: (grade, context, objective, result, scope) => save(null, grade, context, objective, result, scope),
  };
  const releaseNavigation = navigator.register({
    name: 'react-listening', leave: store.close,
    enter({ to }) {
      const destination = app.document.getElementById(to);
      const grade = app.CorexGrades?.current ?? 0;
      if (to === 'g0Task5') store.start({ host: to, mode: 'dance', grade });
      // Grade 3 instruments have their own lesson on the same screen.
      else if (to === 'g0Task3' && grade === 3) return;
      else if (destination?.classList.contains('recognition-screen')) store.start({ host: to, mode: 'recognition', grade, category: destination.dataset.category });
    },
  });
  const releaseLocale = subscribeToPracticeLocale(() => store.setLocale(getPracticeLocale()));
  const hidden = () => { if (app.document.hidden) store.stop(); };
  app.addEventListener('pagehide', store.stop); app.document.addEventListener('visibilitychange', hidden);
  return {
    store, sounds: app.CorexGradeSounds,
    dispose() {
      releaseNavigation(); releaseLocale();
      app.removeEventListener('pagehide', store.stop); app.document.removeEventListener('visibilitychange', hidden);
      store.dispose();
      if (previousLearning === undefined) delete app.CorexLearning; else app.CorexLearning = previousLearning;
      if (previousListening === undefined) delete app.practiceListening; else app.practiceListening = previousListening;
    },
  };
}
