import type { CardIdentity } from '../cards/content';
import { savedRecord, type TaskStorage } from '../learning/taskState';
import { breathLevels, breathPresets, breathRows, normalizeSyllable } from './content';

type Marks = Record<string, unknown>;
export interface BreathSnapshot extends CardIdentity {
  active: boolean;
  presets: readonly string[];
  syllable: string;
  draft: string;
  invalid: boolean;
  step: number;
  levels: number;
  /** A teacher listened to the current syllable at this pyramid height. */
  reviewed: boolean;
  saved: boolean | null;
  flashed: number | null;
}
interface Dependencies { identity(): CardIdentity; storage: TaskStorage; random?: () => number; now?: () => string }

export function createBreathStore({ identity, storage, random = Math.random, now = () => new Date().toISOString() }: Dependencies) {
  // Viewed and reviewed syllables; the short pyramid keeps its own marks.
  let marks: { viewed: Marks; reviewed: Marks; shortViewed: Marks; shortReviewed: Marks } = { viewed: {}, reviewed: {}, shortViewed: {}, shortReviewed: {} };
  const reviews = (levels: number) => levels === 3 ? marks.shortReviewed : marks.reviewed;
  const views = (levels: number) => levels === 3 ? marks.shortViewed : marks.viewed;
  const isReviewed = (syllable: string, levels: number) => Object.prototype.hasOwnProperty.call(reviews(levels), syllable);
  const blank = (): BreathSnapshot => ({ ...identity(), active: false, presets: [...breathPresets], syllable: 'ТА', draft: 'ТА', invalid: false,
    step: 0, levels: breathLevels, reviewed: false, saved: null, flashed: null });
  function restore(): BreathSnapshot {
    const next = blank(), value = storage.load(next);
    marks = { viewed: { ...savedRecord(value.viewed) }, reviewed: { ...savedRecord(value.reviewed) },
      shortViewed: { ...savedRecord(value.shortViewed) }, shortReviewed: { ...savedRecord(value.shortReviewed) } };
    const levels = value.levels === 3 ? 3 : breathLevels;
    const syllable = typeof value.syllable === 'string' && normalizeSyllable(value.syllable) === value.syllable ? value.syllable : next.syllable;
    const step = Number.isInteger(value.step) && Number(value.step) >= 0 && Number(value.step) <= levels ? Number(value.step) : 0;
    return { ...next, active: true, levels, syllable, draft: syllable, step, reviewed: isReviewed(syllable, levels),
      presets: next.presets.includes(syllable) ? next.presets : [syllable, ...next.presets] };
  }
  let snapshot = blank(), disposed = false;
  let flashTimer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const update = (changes: Partial<BreathSnapshot>) => { snapshot = { ...snapshot, ...changes }; listeners.forEach(listener => listener()); };
  const clearTimer = () => { clearTimeout(flashTimer); flashTimer = undefined; };
  const persist = () => storage.save(snapshot, { syllable: snapshot.syllable, step: snapshot.step, levels: snapshot.levels, ...marks });
  /** Every accepted step is kept, so a return continues from the same row. */
  function change(changes: Partial<BreathSnapshot>) {
    clearTimer();
    snapshot = { ...snapshot, ...changes, flashed: null };
    if (snapshot.step === snapshot.levels) views(snapshot.levels)[snapshot.syllable] = true;
    update({ reviewed: isReviewed(snapshot.syllable, snapshot.levels), saved: persist() });
  }
  function pause() {
    if (disposed) return;
    clearTimer();
    if (snapshot.flashed !== null) update({ flashed: null });
  }
  function syncIdentity() {
    if (disposed) return;
    const next = identity();
    if (next.locale === snapshot.locale && next.grade === snapshot.grade && next.learner === snapshot.learner) return;
    clearTimer();
    const ownerChanged = next.grade !== snapshot.grade || next.learner !== snapshot.learner;
    update(ownerChanged ? (snapshot.active ? restore() : blank()) : { ...next, flashed: null });
  }
  function select(syllable: string) {
    syncIdentity();
    if (disposed || !snapshot.active || !snapshot.presets.includes(syllable)) return;
    change({ syllable, draft: syllable, invalid: false, step: 0 });
  }
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    open() { if (!disposed) { clearTimer(); update(restore()); } },
    close() { if (!disposed) { clearTimer(); update(blank()); } },
    pause, syncIdentity, select,
    edit(value: string) {
      syncIdentity();
      if (!disposed && snapshot.active) update({ draft: Array.from(value).slice(0, 3).join(''), invalid: false });
    },
    apply() {
      syncIdentity();
      if (disposed || !snapshot.active) return;
      const syllable = normalizeSyllable(snapshot.draft);
      if (!syllable) { update({ invalid: true }); return; }
      if (!snapshot.presets.includes(syllable)) update({ presets: [syllable, ...snapshot.presets].slice(0, 12) });
      select(syllable);
    },
    nextSyllable() {
      syncIdentity();
      if (!disposed && snapshot.active) select(snapshot.presets[(snapshot.presets.indexOf(snapshot.syllable) + 1) % snapshot.presets.length]);
    },
    randomSyllable() {
      syncIdentity();
      if (!disposed && snapshot.active) select(snapshot.presets[Math.floor(random() * snapshot.presets.length)]);
    },
    setLevels(levels: number) {
      syncIdentity();
      if (disposed || !snapshot.active || levels === snapshot.levels || !(breathRows as readonly number[]).includes(levels)) return;
      change({ levels, step: 0 });
    },
    /** Opens the next row; after the last one the pyramid starts again. */
    advance() {
      syncIdentity();
      if (disposed || !snapshot.active) return;
      change({ step: snapshot.step >= snapshot.levels ? 0 : snapshot.step + 1 });
    },
    /** The mark belongs to the teacher who listened; opening rows never creates it. */
    review() {
      syncIdentity();
      if (disposed || !snapshot.active || snapshot.step < snapshot.levels || snapshot.reviewed) return;
      const list = reviews(snapshot.levels);
      list[snapshot.syllable] = { assessment: 'teacher', at: now() };
      const saved = persist();
      if (!saved) delete list[snapshot.syllable];
      update({ reviewed: saved, saved });
    },
    flash(row: number) {
      syncIdentity();
      if (disposed || !snapshot.active || !Number.isInteger(row) || row < 1 || row > snapshot.levels
        || (snapshot.step > 0 && row > snapshot.step)) return;
      clearTimer();
      update({ flashed: row });
      flashTimer = setTimeout(() => { flashTimer = undefined; update({ flashed: null }); }, 600);
    },
    dispose() { if (!disposed) { clearTimer(); disposed = true; snapshot = blank(); listeners.clear(); } },
  };
}
export type BreathStore = ReturnType<typeof createBreathStore>;
