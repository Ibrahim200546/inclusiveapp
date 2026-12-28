import { beforeEach, expect, it } from 'vitest';
import { readMenuMemory, saveMenuMemory } from './menuMemory';

const storage = () => localStorage;
beforeEach(() => localStorage.clear());

it('remembers the class and the module of each class', () => {
  saveMenuMemory(storage, { grade: 3, modules: { 3: 'math' } });
  expect(readMenuMemory(storage)).toEqual({ grade: 3, modules: { 3: 'math' } });
});
it('starts from the first class when the saved choice is damaged, unknown or unavailable', () => {
  for (const value of ['broken', 'null', '{"grade":9,"modules":{"2":"gone"}}']) {
    localStorage.setItem('eduCorex.menu.v1', value);
    expect(readMenuMemory(storage)).toEqual({ grade: 0, modules: {} });
  }
  const blocked = () => { throw new Error('blocked'); };
  expect(readMenuMemory(blocked)).toEqual({ grade: 0, modules: {} });
  expect(() => saveMenuMemory(blocked, { grade: 2, modules: {} })).not.toThrow();
});
