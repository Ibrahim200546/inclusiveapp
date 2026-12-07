import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';

type Item = { id: string; audio: string; kk: string; ru: string; icon: string };
const windowScope = {};
const load = (name: string) => new Function('window', readFileSync('public/original/js/' + name + '.js', 'utf8'))(windowScope);
load('learning-session'); load('grade-sounds');
const { CorexGradeSounds: sounds, CorexLearning: engine } = windowScope as {
  CorexGradeSounds: {
    categories: Record<string, { sounds: unknown[] }>;
    stages(g: number, c: string): string[];
    practiceStages(g: number, c: string): string[];
    choiceCount(profile: { items: Item[]; grade: number }): number;
    releasedGrade(g: number): number;
    profile(g: number, c: string, stage?: string): { items: Item[]; grade: number; table: number; objectiveCodes: string[] };
    options(items: Item[], target: Item, count?: number): Item[];
  };
  CorexLearning: { create(items: Item[]): { current: Item; markHeard(): void; answer(id: string): { correct: boolean }; next(): void } };
};

describe('class sound banks', () => {
  // Level-1 lessons show two extra recordings inline; later grades keep their own banks.
  const levelOneExtras: Record<string, string[]> = {
    transport: ['helicopter', 'ship'], household: ['bike', 'washer'], technical: ['drill', 'sewing'], emotion: ['snore', 'sigh'],
  };
  for (const category of Object.keys(sounds.categories)) it(category + ' only offers local, allowed answers and covers its bank once per cycle', () => {
    let previous: string[] = [];
    for (let grade = 0; grade < 5; grade++) {
      for (const stage of sounds.stages(grade, category)) {
        const p = sounds.profile(grade, category, stage);
        expect([p.grade, p.table]).toEqual([grade, 5 + 2 * grade]);
        const ids = p.items.map(item => item.id);
        expect(new Set(ids).size).toBe(ids.length);
        if (stage !== 'vehicles') {
          for (const id of previous) expect(ids).toContain(id);
          previous = grade < 2 ? ids.filter(id => !levelOneExtras[category]?.includes(id)) : ids;
        }
        const session = engine.create(p.items), covered = [];
        while (session.current) {
          const target = session.current;
          expect(existsSync('public/original/' + target.audio)).toBe(true);
          expect([target.kk, target.ru, target.icon].every(Boolean)).toBe(true);
          const choices = sounds.options(p.items, target).map(item => item.id);
          expect(choices).toContain(target.id);
          expect(choices.every(id => ids.includes(id))).toBe(true);
          expect(new Set(choices).size).toBe(Math.min(3, ids.length));
          covered.push(target.id); session.markHeard();
          expect(session.answer(target.id).correct).toBe(true); session.next();
        }
        expect(covered.sort()).toEqual([...ids].sort());
      }
    }
  });
  it('expands the instrument bank through both second-grade stages', () => {
    expect([0,1,2,3,4].flatMap(g => sounds.stages(g, 'instruments').map(s => sounds.profile(g,'instruments',s).items.length))).toEqual([2,3,4,6,8,10]);
  });
});

describe('level 1 everyday sounds', () => {
  it('offers four or more sounds per everyday lesson and shows every one as a choice', () => {
    for (const category of ['animals', 'wild', 'nature', 'transport', 'household', 'technical', 'emotion']) {
      const items = sounds.profile(0, category).items;
      expect(items.length).toBeGreaterThanOrEqual(4);
      expect(sounds.options(items, items[0], items.length).map(item => item.id).sort()).toEqual(items.map(item => item.id).sort());
    }
  });
  it('shows the four starters plus two extra sounds in one lesson, without a tab, in transport, household, technical and emotion', () => {
    const lessons = {
      transport: ['car', 'motorcycle', 'train', 'fire-engine', 'helicopter', 'ship'],
      household: ['clock', 'phone', 'schoolbell', 'vacuum', 'bike', 'washer'],
      technical: ['water-pistol', 'bow', 'fireworks', 'balloon', 'drill', 'sewing'],
      emotion: ['laugh', 'cry', 'cough', 'yawn', 'snore', 'sigh'],
    };
    for (const [category, ids] of Object.entries(lessons)) {
      const profile = sounds.profile(sounds.releasedGrade(2), category);
      expect(profile.items.map(item => item.id)).toEqual(ids);
      expect(new Set(profile.items.map(item => item.audio)).size).toBe(6);
      for (const item of profile.items) expect(existsSync('public/original/' + item.audio)).toBe(true);
      expect(sounds.choiceCount(profile)).toBe(6);
      expect(sounds.practiceStages(0, category)).toEqual(['standard']);
    }
  });
});

describe('Table 9 targeted grade-2 banks', () => {
  it('retains existing local sound banks and blocks unapproved objective stages', () => {
    expect(sounds.profile(2, 'nature').items.map(x => x.id)).toEqual(['bird', 'water', 'wind', 'rain', 'thunder', 'storm']);
    expect(sounds.profile(2, 'household').items.map(x => x.id)).toEqual(['clock', 'phone', 'doorbell', 'schoolbell', 'bike', 'vacuum', 'washer', 'dryer']);
    expect(sounds.profile(2, 'household').objectiveCodes).toEqual([]);
    expect(sounds.profile(2, 'nature').objectiveCodes).toEqual([]);
    expect(sounds.profile(2, 'transport').objectiveCodes).toEqual(['2.1.1.13']);
    for (const grade of [0, 1, 2, 3, 4]) for (const [category, draft] of [['nature', 'weather'], ['household', 'familiar']]) {
      expect(sounds.stages(grade, category)).toEqual(['standard']);
      expect(() => sounds.profile(grade, category, draft)).toThrow('Unknown sound profile');
    }
  });
});

it('adds exactly two different released recordings per supported junior category, without altering the starter', () => {
  const added = {
    instruments: ['asatayak', 'violin'], animals: ['rooster', 'duck'], wild: ['eagle', 'cuckoo'],
    nature: ['fire', 'leaves'],
  } as const;
  for (const [category, extra] of Object.entries(added)) {
    for (const grade of [0, 1, 2]) {
      const source = sounds.releasedGrade(grade);
      const original = sounds.profile(source, category);
      const stage = sounds.profile(source, category, 'additional');
      expect(sounds.practiceStages(source, category)).toEqual(['standard', 'additional']);
      expect(stage.items.slice(0, original.items.length)).toEqual(original.items);
      expect(stage.items.slice(-2).map(x => x.id)).toEqual(extra);
      expect(new Set(stage.items.map(x => x.audio)).size).toBe(stage.items.length);
      expect(stage.objectiveCodes).toEqual([]);
      expect(sounds.choiceCount(stage)).toBe(3);
      expect(sounds.choiceCount(original)).toBe(original.items.length);
      for (const item of stage.items.slice(-2)) expect(existsSync('public/original/' + item.audio)).toBe(true);
    }
    for (const grade of [2, 3, 4]) expect(sounds.practiceStages(grade, category)).toEqual(sounds.stages(grade, category));
  }
});

describe('Table 13 grade-4 machine approval boundary', () => {
  const candidate = 'combine-harvester-s0953.mp3';
  it('keeps unapproved audition audio out of the student pack and every sound stage', () => {
    const audition = readFileSync('docs/trello-verification/card14-audition/' + candidate);
    expect(createHash('sha256').update(audition).digest('hex')).toBe('075d6e10f291cf066bffebb6529afbecfeb45426d4a8bdeb220345d0f04c5c0f');
    expect(existsSync('public/original/sounds/technical/' + candidate)).toBe(false);
    for (let grade = 0; grade < 5; grade++) {
      for (const category of Object.keys(sounds.categories)) {
        for (const stage of sounds.practiceStages(grade, category)) {
          expect(sounds.profile(grade, category, stage).items.every(item => !item.audio.endsWith(candidate))).toBe(true);
        }
      }
    }
  });
  it('does not silently pass a fourth machine by duplicating an existing vehicle recording', () => {
    const profile = sounds.profile(4, 'technical', 'vehicles');
    expect(profile.objectiveCodes).toEqual(['4.1.1.17']);
    expect(profile.items.map(item => item.id).sort()).toEqual(['car', 'tractor', 'truck']);
    expect(new Set(profile.items.map(item => item.audio)).size).toBe(3);
    expect(sounds.choiceCount(profile)).toBe(3);
    for (let grade = 0; grade < 4; grade++) expect(sounds.stages(grade, 'technical')).not.toContain('vehicles');
  });
});
