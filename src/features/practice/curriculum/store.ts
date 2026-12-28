import { shuffle } from '../learning/session';
import type { Locale } from '../learning/content';
import { modulesFor, type CatalogItem, type ModuleKey } from '../menus/catalog';
import { create, identity } from './session';
import type { Choice, Lesson, Participation, SessionState, Step } from './types';
import type { CurriculumProgress } from './progress';
import type { CurriculumPlayback } from './playback';

export type Feedback = 'prompt' | 'listening' | 'choose' | 'correct' | 'wrong' | 'model' | 'error' | 'interrupted' | 'stopped' | 'explain' | 'done';
export interface PracticeSnapshot {
  lesson: Lesson; state: SessionState; step: Step | null; choices: Choice[]; learner: string | null; returnTo: string;
  active: boolean; playing: boolean; paused: boolean; feedback: Feedback; persisted: boolean;
  /** The step's own recording is playing, not a question. */
  listening: boolean;
  /** Sentence shown after repeated mistakes, while `feedback` is `explain`. */
  explanation: string | null;
  participation: Participation; breathSyllable: string; round: number;
}
export interface CurriculumSnapshot {
  locale: Locale; learner: string | null;
  catalog: { grade: number; module: ModuleKey; items: CatalogItem[]; lastItem: string | null };
  practice: PracticeSnapshot | null;
}
interface Dependencies {
  lessons: Lesson[]; player: CurriculumPlayback; progress: CurriculumProgress;
  items(grade: number): CatalogItem[]; selectGrade(grade: number): void; openActivity(item: CatalogItem): void;
  /** The module opened last in a class. */
  recallModule(grade: number): ModuleKey | undefined; rememberModule(grade: number, module: ModuleKey): void;
  getLocale(): Locale; getLearner(): string | null; navigate(id: string): void;
  /** Sounds for a right and a wrong answer; the lesson shows the verdict itself. */
  reward(): void; error(): void;
}

/** Answers open as soon as the step's recording sounds. A teacher confirms only after the whole model. */
export function answersOpen({ step, state, playing, listening }: Pick<PracticeSnapshot, 'step' | 'state' | 'playing' | 'listening'>) {
  if (!step || state.solved) return false;
  return step.kind === 'teacher' ? state.heard && !playing : state.heard || playing && listening;
}

export function createCurriculumStore(deps: Dependencies) {
  function classCatalog(grade: number): CurriculumSnapshot['catalog'] {
    const items = deps.items(grade), available = modulesFor(items), recalled = deps.recallModule(grade);
    return { grade, items, lastItem: null, module: recalled && available.includes(recalled) ? recalled : available[0] ?? 'listening' };
  }
  let snapshot: CurriculumSnapshot = { locale: deps.getLocale(), learner: deps.getLearner(), catalog: classCatalog(0), practice: null };
  let session: ReturnType<typeof create> | null = null;
  let generation = 0, round = 0;
  const listeners = new Set<() => void>();
  const publish = () => listeners.forEach(listener => listener());
  function patch(changes: Partial<PracticeSnapshot>) {
    if (!snapshot.practice) return;
    snapshot = { ...snapshot, practice: { ...snapshot.practice, ...changes } }; publish();
  }
  function cancel() { generation++; deps.player.stop(); }
  function active() { return session && snapshot.practice?.active && snapshot.practice.learner === deps.getLearner(); }
  function save() {
    const p = snapshot.practice;
    if (!p || !session || p.learner !== deps.getLearner()) return false;
    return deps.progress.save(p.learner, p.lesson, session.state, p.participation);
  }
  function stop() { cancel(); patch({ playing: false, paused: false, feedback: 'stopped' }); }
  function leave() { cancel(); patch({ active: false, playing: false, paused: false }); }
  function prepare() {
    cancel();
    const step = session!.step;
    snapshot = { ...snapshot, practice: { ...snapshot.practice!, state: session!.state, step,
      choices: step?.kind === 'choice' ? shuffle(step.options) : [], round: ++round,
      playing: false, paused: false, feedback: 'prompt', explanation: null } };
    if (session!.state.complete) snapshot.practice!.persisted = save();
    publish();
  }
  function begin(lesson: Lesson, returnTo: string) {
    cancel();
    const learner = deps.getLearner(), prior = deps.progress.read(learner)[identity(lesson)];
    session = create(lesson, prior?.completed ? undefined : prior as unknown as Record<string, unknown>);
    snapshot = { ...snapshot, learner, practice: { lesson, learner, returnTo,
      state: session.state, step: session.step, choices: [], active: true, playing: false, listening: false, paused: false,
      feedback: 'prompt', explanation: null, persisted: true, participation: prior?.participation === 'independent' ? 'independent' : 'together', breathSyllable: 'та', round } };
    prepare();
  }
  function openLesson(lesson: Lesson, returnTo = 'curriculumCatalog') {
    deps.navigate('curriculumPractice');
    begin(lesson, returnTo);
  }
  function setCatalog(changes: Partial<CurriculumSnapshot['catalog']>) { snapshot = { ...snapshot, catalog: { ...snapshot.catalog, ...changes } }; publish(); }
  /** Shows another class in the menu, at the module that was open there. */
  function showGrade(grade: number) { if (grade !== snapshot.catalog.grade) setCatalog(classCatalog(grade)); }
  function selectModule(module: ModuleKey) {
    const { grade, items } = snapshot.catalog;
    if (!modulesFor(items).includes(module)) return;
    deps.rememberModule(grade, module); setCatalog({ module, lastItem: null });
  }
  function next() {
    if (!active() || snapshot.practice!.playing || !session!.next()) return;
    patch({ persisted: save() }); prepare();
  }
  async function play(path: string | undefined, model = false) {
    if (!active() || !path) return;
    cancel(); const token = generation, current = session!;
    patch({ playing: true, listening: model, paused: false, feedback: 'listening' });
    const result = await deps.player.play(path).catch(() => 'error' as const);
    if (token !== generation || !active()) return;
    if (result === 'ended' && model) current.hear();
    const explanation = result === 'ended' && model ? current.retryExplanation : null;
    if (explanation) current.support();
    patch({ state: current.state, playing: false, paused: false, explanation,
      feedback: result === 'ended' ? current.state.solved ? 'done' : explanation ? 'explain' : 'choose' : result === 'error' ? 'error' : 'interrupted' });
    if (explanation) patch({ persisted: save() });
  }
  return {
    lessons: deps.lessons, openLesson, leave, stop, showGrade, selectModule, selectGrade: deps.selectGrade,
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    openCatalog(grade: number, module?: ModuleKey) {
      deps.selectGrade(grade); showGrade(grade);
      if (module) selectModule(module);
      deps.navigate('curriculumCatalog');
    },
    openItem(item: CatalogItem) {
      setCatalog({ lastItem: item.id });
      if (item.action.kind === 'lesson') openLesson(item.action.lesson); else deps.openActivity(item);
    },
    back() { const to = snapshot.practice?.returnTo; if (to) deps.navigate(to); },
    listen: () => play(session?.step?.audio, true),
    question: () => play(session?.step?.questionAudio),
    togglePause() {
      if (!active() || !snapshot.practice!.playing) return;
      const paused = !snapshot.practice!.paused;
      patch({ paused }); if (paused) deps.player.pause(); else deps.player.resume();
    },
    answer(value: string, now?: number) {
      if (!active() || !answersOpen(snapshot.practice!)) return;
      if (snapshot.practice!.listening) session!.hear();
      const verdict = session!.answer(value, now); if (!verdict.accepted) return;
      if (snapshot.practice!.playing) { cancel(); patch({ playing: false, paused: false }); }
      patch({ state: session!.state, feedback: verdict.correct ? 'correct' : 'wrong', explanation: null, persisted: save() });
      if (verdict.correct) deps.reward(); else deps.error();
    },
    model() {
      if (!active() || snapshot.practice!.playing || session!.state.heard || !session!.model()) return;
      patch({ state: session!.state, feedback: 'model' });
    },
    support() { if (active()) { session!.support(); patch({ state: session!.state, persisted: save() }); } },
    move(from: number, to: number) {
      if (!active() || !answersOpen(snapshot.practice!)) return;
      if (snapshot.practice!.listening) session!.hear();
      if (!session!.move(from, to)) return;
      patch({ state: session!.state, persisted: save() });
    },
    setParticipation(participation: Participation) { if (active()) { patch({ participation }); patch({ persisted: save() }); } },
    setSyllable(breathSyllable: string) { if (active() && !session!.state.heard && !session!.state.solved) patch({ breathSyllable }); },
    next,
    restart() {
      if (!active()) return;
      session!.restart(); patch({ persisted: save() }); prepare();
    },
    setLocale(locale: Locale) {
      if (locale === snapshot.locale) return;
      cancel(); snapshot = { ...snapshot, locale };
      if (snapshot.practice) patch({ playing: false, paused: false, feedback: snapshot.practice.state.solved ? 'correct' : 'prompt' }); else publish();
    },
    changeLearner() {
      const learner = deps.getLearner(); if (learner === snapshot.learner) return;
      const wasActive = snapshot.practice?.active;
      cancel(); session = null; snapshot = { ...snapshot, learner, practice: null }; publish();
      if (wasActive) deps.navigate('curriculumCatalog');
    },
    dispose() { cancel(); session = null; snapshot = { ...snapshot, practice: null }; listeners.clear(); },
  };
}
export type CurriculumStore = ReturnType<typeof createCurriculumStore>;
