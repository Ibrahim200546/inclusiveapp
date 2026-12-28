import type { Locale } from './content';

/** Local practice state of one task. It never turns viewing or a teacher mark into a speech score. */
export interface TaskOwner { learner: string | null; grade: number }
export interface TaskStorage {
  load(owner: TaskOwner): Record<string, unknown>;
  /** False when the device storage is closed or full. */
  save(owner: TaskOwner, value: object): boolean;
}
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** `grade` keeps every class apart; `section` shares one record between classes 0 and 1. */
export function createTaskStorage(task: string, scope: 'section' | 'grade', app: Window = window): TaskStorage {
  const context = ({ learner, grade }: TaskOwner) => ({ learner: learner || 'guest', section: scope === 'grade' || grade > 1 ? String(grade) : '0-1',
    ...(scope === 'grade' ? { grade } : {}) });
  const key = (owner: TaskOwner) => { const { learner, section } = context(owner); return 'eduCorex.task.v1:' + JSON.stringify([learner, section, task]); };
  return {
    load(owner) {
      try { const value = JSON.parse(app.localStorage.getItem(key(owner)) || 'null'); return isRecord(value) ? value : {}; } catch { return {}; }
    },
    save(owner, value) {
      try {
        app.localStorage.setItem(key(owner), JSON.stringify({ ...value, context: context(owner), updatedAt: new Date().toISOString() }));
        return true;
      } catch { return false; }
    },
  };
}
export const savedRecord = (value: unknown) => isRecord(value) ? value : {};
export const deviceNote = (saved: boolean, locale: Locale) => saved ? (locale === 'ru' ? 'На этом устройстве' : 'Осы құрылғыда') : (locale === 'ru' ? 'Не сохранено' : 'Сақталмады');
