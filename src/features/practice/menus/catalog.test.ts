import { describe, expect, it } from 'vitest';
import curriculum from '../data/curriculum.json';
import { soundLibrary } from '../data/soundLibrary';
import type { Lesson } from '../curriculum/types';
import { catalogItems, moduleTopics, modulesFor, searchItems, soundPair } from './catalog';
import { createGradeMenus } from './definitions';

const lessons = curriculum.lessons as unknown as Lesson[];
const menus = createGradeMenus(soundLibrary);
const items = (grade: number) => catalogItems(grade, lessons, menus);

describe('lesson catalog', () => {
  it('shows every lesson and activity of a class exactly once', () => {
    for (let grade = 0; grade < 5; grade++) {
      const all = items(grade), ids = all.map(item => item.id);
      expect(new Set(ids).size).toBe(ids.length);
      const shown = modulesFor(all).flatMap(module => moduleTopics(module, all)).flatMap(topic => topic.items.map(item => item.id));
      expect(shown.sort()).toEqual([...ids].sort());
    }
  });
  it('gives every topic of a long module a heading in both languages', () => {
    for (let grade = 0; grade < 5; grade++) for (const module of modulesFor(items(grade))) {
      const topics = moduleTopics(module, items(grade));
      if (topics.length > 1) for (const topic of topics) expect(topic.labels.every(Boolean), `${grade} ${module} ${topic.key}`).toBe(true);
    }
  });
  it('keeps the modules in one order for every class', () => {
    const order = modulesFor(items(0));
    for (const grade of [2, 3, 4]) expect(modulesFor(items(grade))).toEqual(order.filter(module => modulesFor(items(grade)).includes(module)));
  });
  it('puts the unfamiliar texts about nature under nature', () => {
    const nature = moduleTopics('comprehension', items(3)).find(topic => topic.key === 'nature');
    expect(nature?.items.map(item => item.id)).toContain('g3-unfamiliar-11');
  });
  it('names every lesson in Russian without Kazakh letters, except letters and words being taught', () => {
    for (let grade = 0; grade < 5; grade++) for (const { labels: [, ru], module } of items(grade))
      if (module !== 'phonetics') expect(ru).not.toMatch(/[ӘҒҢӨҰҮҺІәғқңөұүһі]/);
  });
  it('gives classes 0 and 1 one programme and class 2 a copy with its own progress', () => {
    expect(items(0)).toEqual(items(1));
    const second = items(2);
    for (const item of items(0)) if (item.id !== 'speech-pyramids') {
      const copy = second.find(other => other.id === item.id);
      expect(copy).toBeDefined();
      if (item.progressKey) expect(copy!.progressKey).not.toBe(item.progressKey);
    }
    expect(second.map(item => item.id)).toEqual(expect.arrayContaining(['math-misaldary', 'g2-punctuation']));
    expect(items(0).map(item => item.id)).not.toContain('math-misaldary');
  });
  it('has both languages and an icon for every item', () => {
    for (let grade = 0; grade < 5; grade++) for (const item of items(grade)) expect([...item.labels, item.icon].every(Boolean)).toBe(true);
  });
  it('finds tasks by either language and by a pair of letters', () => {
    const ids = (query: string) => searchItems(query, items(0)).map(item => item.id);
    expect(ids('БАҚА')).toEqual(['g0TaskFrog']); expect(ids('лягушка')).toEqual(['g0TaskFrog']);
    const pair = items(0).find(item => soundPair(item.labels[0]))!, [first, second] = soundPair(pair.labels[0])!;
    for (const query of [first + second, `${first} - ${second}`, `${first}–${second}`.toLowerCase()]) expect(ids(query)).toContain(pair.id);
    expect(ids('жоқ нәрсе')).toEqual([]);
  });
});
