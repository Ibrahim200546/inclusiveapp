import type { NavigationTransition } from '../navigation/screenNavigator';

export type Grade = 0 | 1 | 2 | 3 | 4;
export type JuniorGrade = 0 | 1;
export const gradeParent = (grade: Grade) => `grade${grade < 2 ? 0 : grade}Menu`;

export function createGradeStore() {
  let snapshot = { current: 0 as Grade, junior: 0 as JuniorGrade };
  const listeners = new Set<() => void>();
  function update(changes: Partial<typeof snapshot>) {
    if (Object.entries(changes).every(([key, value]) => snapshot[key as keyof typeof snapshot] === value)) return;
    snapshot = { ...snapshot, ...changes };
    listeners.forEach(listener => listener());
  }
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    /** Opens a class from the menu or a link. */
    select(value: number) {
      if (!Number.isInteger(value) || value < 0 || value > 4) return;
      update({ current: value as Grade, ...(value < 2 && { junior: value as JuniorGrade }) });
    },
    selectJunior(value: JuniorGrade) {
      if (value !== 0 && value !== 1) return;
      update({ current: value, junior: value });
    },
    prepare({ to, requested = to }: NavigationTransition) {
      const match = /^grade([0234])Menu$/.exec(requested);
      if (match) update({ current: match[1] === '0' ? snapshot.junior : Number(match[1]) as Grade });
    },
  };
}

export type GradeStore = ReturnType<typeof createGradeStore>;
