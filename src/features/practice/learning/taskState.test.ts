import { beforeEach, expect, it, vi } from 'vitest';
import { createTaskStorage } from './taskState';

beforeEach(() => localStorage.clear());
it('shares a section record between classes 0 and 1 and separates learners, tasks and upper classes', () => {
  const storage = createTaskStorage('rhythm', 'section');
  expect(storage.save({ learner: null, grade: 0 }, { level: 2 })).toBe(true);
  expect(storage.load({ learner: null, grade: 1 })).toMatchObject({ level: 2 });
  expect(storage.load({ learner: null, grade: 2 })).toEqual({}); expect(storage.load({ learner: 'another', grade: 0 })).toEqual({});
  expect(createTaskStorage('breath', 'section').load({ learner: null, grade: 0 })).toEqual({});
  const perGrade = createTaskStorage('rhythm', 'grade'); perGrade.save({ learner: null, grade: 0 }, { level: 1 });
  expect(perGrade.load({ learner: null, grade: 1 })).toEqual({});
});
it('survives corrupt and blocked storage', () => {
  const storage = createTaskStorage('rhythm', 'section'), owner = { learner: null, grade: 3 };
  storage.save(owner, { level: 1 }); localStorage.setItem(Object.keys(localStorage)[0], '[broken');
  expect(storage.load(owner)).toEqual({});
  const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  try { expect(storage.save(owner, {})).toBe(false); } finally { blocked.mockRestore(); }
});
