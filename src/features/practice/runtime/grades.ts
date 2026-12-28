import type { SoundLibrary } from '../learning/listeningStore';
import type { ListeningMode } from '../learning/content';
import type { ProgressScope } from '../learning/progress';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { createGradeStore, gradeParent, type JuniorGrade } from '../menus/gradeStore';
import { createGradeMenus, type MenuAction } from '../menus/definitions';

type GradeWindow = Window & {
  CorexGrades?: { readonly current: number; readonly junior: number; readonly parent: string;
    select(value: number): void; selectJunior(value: JuniorGrade): void; recordListening(objective: string, detail: Record<string, unknown>, scope?: ProgressScope): boolean;
    recordRecognition(objective: string, detail: Record<string, unknown>): boolean };
  CorexGradeSounds: SoundLibrary;
  practiceListening?: { open(mode: Exclude<ListeningMode, 'recognition'>): void;
    saveProgress(grade: number, context: string, objective: string, detail: Record<string, unknown>, scope?: ProgressScope): boolean };
  openArticulationMap?(from: string): void;
};

/** Public exercise entry points and progress APIs delegate to the React stores. */
export function installPracticeGrades(navigator: ScreenNavigator, app = window as unknown as GradeWindow) {
  const previous = app.CorexGrades;
  const store = createGradeStore();
  app.CorexGrades = {
    get current() { return store.getSnapshot().current; },
    get junior() { return store.getSnapshot().junior; },
    get parent() { return gradeParent(store.getSnapshot().current); },
    select: store.select, selectJunior: store.selectJunior,
    recordListening: (objective, detail, scope) => app.practiceListening?.saveProgress(store.getSnapshot().current, 'listening', objective, detail, scope) ?? false,
    recordRecognition: (objective, detail) => app.practiceListening?.saveProgress(store.getSnapshot().current, 'recognition', objective, detail) ?? false,
  };
  let lastGrade = store.getSnapshot().current;
  const releaseChanges = store.subscribe(() => {
    if (lastGrade === store.getSnapshot().current) return;
    lastGrade = store.getSnapshot().current;
    app.dispatchEvent(new Event('learning-grade-change'));
  });
  const releaseNavigation = navigator.register({ name: 'react-grades', prepare: store.prepare });
  function openExercise(action: Exclude<MenuAction, { kind: 'lesson' | 'syllables' }>, from: string) {
    switch (action.kind) {
      case 'screen':
        navigator.navigate(action.screen); break;
      case 'articulation': app.openArticulationMap?.(from); break;
      case 'listening': app.practiceListening?.open(action.mode); break;
    }
  }
  return { store, menus: createGradeMenus(app.CorexGradeSounds), openExercise,
    dispose() {
      releaseNavigation(); releaseChanges();
      if (previous === undefined) delete app.CorexGrades; else app.CorexGrades = previous;
    } };
}

export type GradeRuntime = ReturnType<typeof installPracticeGrades>;
