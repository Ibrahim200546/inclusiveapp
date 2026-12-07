import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';

const source = (path: string) => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
function task(name: string, saved?: Record<string, string>, learner = 'a') {
  const dom = new JSDOM(source(`public/original/tasks/${name}.html`), { url: 'https://example.test/original/tasks/', runScripts: 'outside-only' });
  const w = dom.window;
  let context = { learner, section: '0-1' };
  Object.defineProperty(w, 'parent', { value: { CorexTaskContext: () => context } });
  w.setInterval = (() => 0) as any;
  w.localStorage.setItem('profileLang', 'ru');
  Object.entries(saved || {}).forEach(([key, value]) => w.localStorage.setItem(key, value));
  w.eval(source('public/original/js/task-local-state.js'));
  w.document.querySelectorAll('script:not([src])').forEach(script => w.eval(script.textContent || ''));
  return { w, close: () => w.close(), switchLearner: () => { context = { ...context, learner: 'b' }; }, snapshot: () => Object.fromEntries(Object.keys(w.localStorage).map(key => [key, w.localStorage.getItem(key)!])) };
}
describe('reconstructed local practice', () => {
  it('restores viewed rows independently from an idempotent teacher observation', () => {
    const a = task('bir_tinispen_oku');
    const click = (id: string) => (a.w.document.getElementById(id) as HTMLButtonElement).click();
    for (let i = 0; i < 6; i++) click('goBtn');
    expect(a.w.CorexTaskState.load('one-breath-reading').reviewed).toEqual({});
    expect(a.w.CorexTaskState.load('one-breath-reading').viewed['ТА']).toBe(true);
    click('teacherBtn');
    const review = a.w.CorexTaskState.load('one-breath-reading').reviewed;
    click('teacherBtn');
    expect(a.w.CorexTaskState.load('one-breath-reading').reviewed).toEqual(review);
    const b = task('bir_tinispen_oku', a.snapshot());
    expect(b.w.document.getElementById('prog')!.textContent).toBe('6 / 6');
    expect((b.w.document.getElementById('teacherBtn') as HTMLButtonElement).disabled).toBe(true);
    const c = task('bir_tinispen_oku', a.snapshot(), 'b');
    expect(c.w.document.getElementById('prog')!.textContent).toBe('0 / 6');
    a.switchLearner(); expect(a.w.CorexTaskState.current()).toBe(false);
    a.close(); b.close(); c.close();
  });
  it('keeps three-row rehearsal and its review separate from legacy full-length records', () => {
    const a = task('bir_tinispen_oku');
    const doc = a.w.document;
    const rows = doc.getElementById('breathRows') as HTMLSelectElement;
    const review = doc.getElementById('teacherBtn') as HTMLButtonElement;
    const advance = doc.getElementById('goBtn') as HTMLButtonElement;
    const change = (value: string) => {
      rows.value = value;
      rows.dispatchEvent(new a.w.Event('change', { bubbles: true }));
    };
    advance.click();
    change('3');
    expect(doc.getElementById('prog')!.textContent).toBe('0 / 3');
    expect(doc.querySelectorAll('#pyr .lvl')).toHaveLength(3);
    for (let i = 0; i < 3; i++) {
      expect(review.disabled).toBe(true);
      advance.click();
    }
    const store = a.w.CorexTaskState;
    expect(store.load('one-breath-reading')).toMatchObject({
      levels: 3, shortViewed: { 'ТА': true }, shortReviewed: {}, viewed: {}, reviewed: {},
    });
    expect(review.disabled).toBe(false);
    review.click();
    const b = task('bir_tinispen_oku', a.snapshot());
    expect(b.w.document.getElementById('prog')!.textContent).toBe('3 / 3');
    expect((b.w.document.getElementById('teacherBtn') as HTMLButtonElement).disabled).toBe(true);
    change('6');
    expect(doc.getElementById('prog')!.textContent).toBe('0 / 6');
    for (let i = 0; i < 6; i++) advance.click();
    expect(review.disabled).toBe(false);
    review.click();
    expect(store.load('one-breath-reading')).toMatchObject({
      levels: 6, shortReviewed: { 'ТА': { assessment: 'teacher' } },
      reviewed: { 'ТА': { assessment: 'teacher' } },
    });
    a.close(); b.close();
  });
  it('allows retrying a teacher observation that could not be stored', () => {
    const a = task('bir_tinispen_oku');
    const advance = a.w.document.getElementById('goBtn') as HTMLButtonElement;
    const teacher = a.w.document.getElementById('teacherBtn') as HTMLButtonElement;
    for (let i = 0; i < 6; i++) advance.click();
    const store = a.w.CorexTaskState;
    const save = store.save.bind(store);
    store.save = () => false;
    teacher.click();
    expect(teacher.disabled).toBe(false);
    expect(a.w.document.getElementById('savedStatus')!.textContent).toContain('Не сохранено');
    expect(store.load('one-breath-reading').reviewed).toEqual({});
    store.save = save;
    teacher.click();
    expect(teacher.disabled).toBe(true);
    expect(store.load('one-breath-reading').reviewed['ТА'].assessment).toBe('teacher');
    a.close();
  });
  it('restores a learner-entered syllable in the keyboard-selectable presets', () => {
    const a = task('bir_tinispen_oku');
    (a.w.document.getElementById('own') as HTMLInputElement).value = 'ТӘ';
    (a.w.document.getElementById('okBtn') as HTMLButtonElement).click();
    const b = task('bir_tinispen_oku', a.snapshot());
    expect(b.w.document.querySelector('#chips button[aria-pressed="true"]')!.textContent).toBe('ТӘ');
    a.close(); b.close();
  });
  it('keeps keyboard focus on the selected syllable and marks the viewed line without assessing it', () => {
    const a = task('bir_tinispen_oku');
    const doc: Document = a.w.document;
    const select = Array.from(doc.querySelectorAll<HTMLButtonElement>('#chips button')).find(button => button.textContent === 'МА')!;
    select.focus(); select.click();
    expect(doc.activeElement!.textContent).toBe('МА');
    expect(doc.activeElement!.getAttribute('aria-pressed')).toBe('true');
    (doc.getElementById('goBtn') as HTMLButtonElement).click();
    expect(doc.querySelector('#pyr [aria-current="step"]')!.textContent).toBe('МА');
    expect(doc.querySelectorAll('#pyr [aria-hidden="true"]')).toHaveLength(5);
    (doc.getElementById('goBtn') as HTMLButtonElement).click();
    expect(doc.querySelector('#pyr [aria-current="step"]')!.textContent).toBe('МАМА');
    expect(doc.getElementById('prog')!.getAttribute('role')).toBe('status');
    expect(a.w.CorexTaskState.load('one-breath-reading').reviewed).toEqual({});
    expect(doc.querySelector('.conf')).toBeNull();
    a.close();
  });
  it('keeps rhythm level and completed attempts across reload without fabricating a grade', () => {
    const a = task('povtori_ritm');
    a.w.CorexTaskState.save('repeat-rhythm', { level: 2, rounds: { 2: 1 }, done: [0], attempts: [{ correct: true }] });
    const b = task('povtori_ritm', a.snapshot());
    expect(b.w.document.querySelector('#levels .on')!.textContent).toBe('3');
    expect(b.w.document.getElementById('prog')!.textContent).toBe('⭐☆☆');
    expect(b.w.CorexTaskState.load('repeat-rhythm').context).toEqual({ learner: 'a', section: '0-1' });
    expect(b.w.CorexTaskState.load('repeat-rhythm').attempts).toHaveLength(1);
    const c = task('povtori_ritm', a.snapshot(), 'b');
    expect(c.w.document.getElementById('prog')!.textContent).toBe('☆☆☆');
    a.close(); b.close(); c.close();
  });
});

it('exposes both junior lesson variants while preserving their original storage identities', () => {
  const w = new JSDOM('', { runScripts: 'outside-only' });
  w.window.eval(source('public/original/js/curriculum-content.js'));
  w.window.eval(source('public/original/js/curriculum-session.js'));
  const ui = source('public/original/js/curriculum-ui.js');
  const fn = ui.slice(ui.indexOf('  function lessonsForGrade('), ui.indexOf('  function topicPath('));
  const list = new Function('content', 'tr', fn + '; return lessonsForGrade(0);')(w.window.CorexCurriculumContent, (kk: string) => kk);
  expect(list.some((lesson: any) => lesson.id === 'one-breath')).toBe(false);
  const breaths = list.filter((lesson: any) => lesson.id === 'word-stress');
  expect(breaths).toHaveLength(2);
  expect(breaths[1].navigationId).toBe('word-stress-variant-1');
  expect(w.window.CorexCurriculum.identity(breaths[0])).not.toBe(w.window.CorexCurriculum.identity(breaths[1]));
  for (const lesson of list.filter((lesson: any) => !lesson.embed)) {
    const original = w.window.CorexCurriculumContent.lessons.find((item: any) => item.id === lesson.id && item.grade === lesson.grade);
    expect(w.window.CorexCurriculum.identity(lesson)).toBe(w.window.CorexCurriculum.identity(original));
    expect(lesson.steps).toEqual(original.steps);
  }
  w.window.close();
});
