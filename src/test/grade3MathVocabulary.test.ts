import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

type Step = { id: string; kind: string; audio: string; answer: string; skill?: string; display?: string };
type Lesson = { grade: number; id: string; steps: Step[] };
type Record = { step: string; assessment: string };
type Session = {
  hear(): boolean;
  next(): boolean;
  answer(value: string): { accepted: boolean; correct?: boolean };
  state: { complete: boolean; records: Record[] };
  comparisonResults: unknown;
};
const scope = {} as {
  CorexCurriculum: { create(lesson: Lesson, resume?: { results: Record[] }): Session };
  CorexCurriculumContent: { lessons: Lesson[] };
};
for (const file of ['curriculum-session.js', 'curriculum-content.js']) {
  new Function('window', readFileSync(`public/original/js/${file}`, 'utf8'))(scope);
}
const lessons = scope.CorexCurriculumContent.lessons.filter(item => item.grade === 3);
const lesson = lessons.find(item => item.id === 'g3-term-practice')!;
const old = lessons.find(item => item.id === 'math-terms')!;

it('reuses the released problem recording without changing existing grade 3 arithmetic', () => {
  expect(old.steps.map(step => step.id)).toEqual(['term-0']);
  expect(lesson.steps.map(step => step.audio)).toEqual([old.steps[0].audio, old.steps[0].audio, old.steps[0].audio]);
  expect(lesson.steps.map(step => step.kind)).toEqual(['choice', 'choice', 'teacher']);
  expect(lesson.steps[0].answer).toBe('Екі сөредегі кітаптардың жалпы саны');
  expect(lesson.steps[1].answer).toBe('10');
  expect(lesson.steps[2].skill).toBe('problem-composition');
});

it('stores recognition and arithmetic separately and never substitutes a numeric answer for teacher review', () => {
  const session = scope.CorexCurriculum.create(lesson);
  expect(session.answer(lesson.steps[0].answer)).toEqual({ accepted: false });
  expect(session.hear()).toBe(true);
  expect(session.answer(lesson.steps[0].answer)).toEqual({ accepted: true, correct: true });
  expect(session.next()).toBe(true);
  expect(session.answer('10')).toEqual({ accepted: true, correct: true });
  const resumed = scope.CorexCurriculum.create(lesson, { results: session.state.records });
  expect(resumed.answer('teacher-confirmed')).toEqual({ accepted: false });
  expect(resumed.state.complete).toBe(false);
  expect(resumed.hear()).toBe(true);
  expect(resumed.answer('10')).toEqual({ accepted: false });
  expect(resumed.answer('teacher-confirmed')).toEqual({ accepted: true, correct: true });
  expect(resumed.next()).toBe(true);
  expect(resumed.state.complete).toBe(true);
  expect(resumed.state.records.map(record => [record.step, record.assessment])).toEqual([
    ['recognition-0', 'choice'], ['calculation-0', 'choice'], ['composition-0', 'teacher'],
  ]);
  expect(resumed.comparisonResults).toEqual({
    recognition: { total: 1, completed: 1, firstTry: 1 },
    calculation: { total: 1, completed: 1, firstTry: 1 },
  });
});
