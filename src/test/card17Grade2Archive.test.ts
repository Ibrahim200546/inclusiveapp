import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Step = { id: string; kind: string; answer?: string; audio?: string; options?: {value: string}[] };
type Lesson = {
  id: string;
  grade: number;
  table: number;
  objectiveCodes: string[];
  progressObjectiveCodes?: string[];
  conditionalObjectiveCodes?: string[];
  sourceMappingPending?: boolean;
  steps: Step[];
};
type Count = { total: number; completed: number; firstTry: number };
type Session = {
  state: { records: object[] };
  comparisonResults: { recognition: Count; calculation: Count } | null;
  answer(value: string, when: number): { accepted: boolean; correct?: boolean };
  hear(): void;
  next(): boolean;
};
const scope = {} as {
  CorexCurriculum: { create(lesson: Lesson, resume?: object): Session; identity(lesson: Lesson): string };
  CorexCurriculumContent: { lessons: Lesson[] };
};
for (const file of ['curriculum-content.js', 'curriculum-session.js']) {
  new Function('window', readFileSync('public/original/js/' + file, 'utf8'))(scope);
}
const engine = scope.CorexCurriculum;
const lesson = (id: string) => scope.CorexCurriculumContent.lessons.find(item => item.grade === 2 && item.id === id)!;

describe('Trello 17: original Grade 2 data remains separate from the Grade 2 menu', () => {
  it('maps dialogue vocabulary practice, preserves old progress and does not turn role repeats into automated scores', () => {
    const dialogue = lesson('g2-library');
    expect(dialogue).toMatchObject({ table: 9, objectiveCodes: ['2.2.1.16'], progressObjectiveCodes: [] });
    expect(engine.identity(dialogue)).toBe('2:9:speech-comprehension:unmapped:g2-library');
    const s = engine.create(dialogue);
    expect(s.answer(dialogue.steps[0].answer!, 1000).accepted).toBe(false);
    s.hear();
    expect(s.answer(dialogue.steps[0].answer!, 1000).correct).toBe(true);
    s.next(); s.hear();
    expect(s.answer(dialogue.steps[0].answer!, 1500).accepted).toBe(false);
    expect(s.answer('teacher-confirmed', 1500).correct).toBe(true);
    expect(s.state.records[1]).toMatchObject({ assessment: 'teacher' });
    expect(dialogue.steps.every(step => step.audio && existsSync('public/original/' + step.audio))).toBe(true);
  });

  it('does not present picture ordering as question-and-answer assessment', () => {
    const pictures = lesson('g2-unfamiliar-9-pictures');
    expect(pictures).toMatchObject({
      objectiveCodes: [], progressObjectiveCodes: ['2.3.1.4'],
      conditionalObjectiveCodes: ['2.3.1.4'], sourceMappingPending: true,
    });
    expect(pictures.steps[0].kind).toBe('order');
    expect(engine.identity(pictures)).toBe('2:9:speech-comprehension:2.3.1.4:g2-unfamiliar-9-pictures');
  });

  it('keeps action recognition and calculation distinct across an interrupted exercise', () => {
    const comparisons = lesson('g2-comparison');
    const s = engine.create(comparisons);
    const first = comparisons.steps[0];
    expect(s.answer(first.answer!, 1000).accepted).toBe(false);
    s.hear();
    expect(s.answer(first.options!.find(x => x.value !== first.answer)!.value, 1000).correct).toBe(false);
    expect(s.answer(first.answer!, 1400).correct).toBe(true);
    expect(s.next()).toBe(true);
    const continued = engine.create(comparisons, { results: s.state.records });
    continued.hear();
    expect(continued.answer(comparisons.steps[1].answer!, 1800).correct).toBe(true);
    expect(continued.comparisonResults).toEqual({
      recognition: { total: 4, completed: 1, firstTry: 0 },
      calculation: { total: 4, completed: 1, firstTry: 1 },
    });
  });
});
