import type { AudioWindow } from '../audio/types';
import { createCurriculumStore } from '../curriculum/store';
import { createCurriculumPlayback } from '../curriculum/playback';
import { createCurriculumProgress } from '../curriculum/progress';
import { lessonIcon } from '../curriculum/presentation';
import { catalogItems, type CatalogItem, type ModuleKey } from '../menus/catalog';
import { readMenuMemory, saveMenuMemory } from '../menus/menuMemory';
import { menuScreen } from '../menus/screens';
import type { Lesson, SessionState } from '../curriculum/types';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import type { GradeRuntime } from './grades';
import { getPracticeLocale, subscribeToPracticeLocale } from './bridge';

type CurriculumWindow = AudioWindow & {
  CorexCurriculumContent: { lessons: Lesson[] };
  CorexCurriculumUI?: {
    open(grade: number, parent: string, module?: ModuleKey): void; openLesson(lesson: Lesson, from?: string): void; lessonIcon: typeof lessonIcon;
    getState(): Partial<SessionState> & { grade: number; lesson?: string; active: boolean; playing: boolean };
  };
  playSuccess?(): void;
  playError?(): void;
};
interface Services { grades: GradeRuntime; openSyllables(from: string): void }

/** Only menu entry points remain global; React owns both screens and the lesson state. */
export function installPracticeCurriculum(navigator: ScreenNavigator, { grades, openSyllables }: Services, app = window as CurriculumWindow) {
  const previous = app.CorexCurriculumUI, { lessons } = app.CorexCurriculumContent;
  /** True while an activity opened from the catalog is on screen. */
  let visiting = false;
  function openActivity({ action, source = menuScreen }: CatalogItem) {
    if (action.kind === 'syllables') openSyllables(source);
    else if (action.kind !== 'lesson') grades.openExercise(action, source);
    visiting = true;
  }
  const storage = () => app.localStorage, memory = readMenuMemory(storage);
  const store = createCurriculumStore({
    recallModule: grade => memory.modules[grade],
    rememberModule(grade, module) { memory.modules[grade] = module; saveMenuMemory(storage, memory); },
    lessons, player: createCurriculumPlayback(app), items: grade => catalogItems(grade, lessons, grades.menus),
    selectGrade: grades.store.select, openActivity,
    progress: createCurriculumProgress(() => app.localStorage), getLocale: getPracticeLocale,
    getLearner: () => null, navigate: navigator.navigate,
    reward: () => app.playSuccess?.(), error: () => app.playError?.(),
  });
  app.CorexCurriculumUI = {
    open: (grade, _parent, module) => store.openCatalog(grade, module), openLesson: store.openLesson, lessonIcon,
    getState() {
      const { practice, catalog } = store.getSnapshot();
      return { ...practice?.state, grade: practice?.active ? practice.lesson.grade : catalog.grade,
        lesson: practice?.lesson.id, active: Boolean(practice?.active), playing: Boolean(practice?.playing) };
    },
  };
  const releaseGrade = grades.store.subscribe(() => {
    const { current } = grades.store.getSnapshot();
    store.showGrade(current);
    if (memory.grade !== current) { memory.grade = current; saveMenuMemory(storage, memory); }
  });
  grades.store.select(memory.grade);
  const releaseNavigation = navigator.register({ name: 'react-curriculum',
    leave({ to, requested }) {
      store.leave();
      if (to !== menuScreen) return;
      const returning = visiting && Boolean(requested);
      visiting = false;
      // Several classes share one activity: going back must not switch to the class it was made for.
      if (returning) navigator.navigate(menuScreen);
    } });
  const releaseLocale = subscribeToPracticeLocale(() => store.setLocale(getPracticeLocale()));
  const hidden = () => { if (app.document.hidden) store.stop(); };
  app.addEventListener('pagehide', store.stop); app.document.addEventListener('visibilitychange', hidden);
  return { store, dispose() {
    releaseNavigation(); releaseGrade(); releaseLocale();
    app.removeEventListener('pagehide', store.stop); app.document.removeEventListener('visibilitychange', hidden);
    store.dispose();
    if (previous === undefined) delete app.CorexCurriculumUI; else app.CorexCurriculumUI = previous;
  } };
}
