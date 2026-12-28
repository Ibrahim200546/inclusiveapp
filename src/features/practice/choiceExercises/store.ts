import { create } from '../learning/session';
import { exercises, exerciseKey, exerciseItems, hasAllSamples, type Choice } from './content';
export type SampleNotice = '' | 'duplicate' | 'silence' | 'file' | 'partial' | 'ready' | 'default';
type Phase = 'idle' | 'playing' | 'ready' | 'correct' | 'wrong' | 'error' | 'setup';
export function createChoiceStore(deps: { play(choice: Choice): Promise<void>; stop(): void; reward(): void; error(): void; record(mode: string, result: Record<string, unknown>, teacher: boolean): void }) {
  let state = { screen: '', mode: 'duration', phase: 'idle' as Phase, samples: {} as Record<string, { src: string; fingerprint: string }>, sampleVersion: 0, notice: '' as SampleNotice, index: 0, total: 0, picked: '' };
  const listeners = new Set<() => void>();
  let revision = 0, session: ReturnType<typeof create<Choice & { answer: string }>> | null = null;
  const update = (patch: Partial<typeof state>) => { state = { ...state, ...patch }; listeners.forEach(fn => fn()); };
  const position = () => ({ index: session?.state.index ?? 0, total: session?.state.total ?? 0 });
  const stop = () => { revision++; deps.stop(); };
  const reset = () => {
    stop(); const exercise = exercises[exerciseKey(state.screen, state.mode)];
    session = exercise && (exercise.samples !== 'required' || hasAllSamples(exerciseKey(state.screen, state.mode), state.samples)) ? create(exerciseItems(exerciseKey(state.screen, state.mode), state.samples)) : null;
    update({ phase: session ? 'idle' : 'setup', picked: '', ...position() });
  };
  function next() { if (!session?.next()) return; if (!session.current) session.restart(); stop(); update({ phase: 'idle', picked: '', ...position() }); }
  return {
    getSnapshot: () => state,
    subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
    open(screen: string) { update({ screen }); reset(); },
    close() { stop(); session = null; update({ screen: '', notice: '', phase: 'idle', sampleVersion: state.sampleVersion + 1 }); },
    pause() { stop(); update({ phase: session?.state.answered ? 'correct' : session ? 'idle' : 'setup' }); },
    mode(mode: string) { update({ mode }); reset(); },
    async play() {
      if (!state.screen || !session?.current || state.phase === 'playing' || session.state.answered) return;
      stop(); const token = revision; update({ phase: 'playing', notice: '', picked: '' });
      try { await deps.play(session.current); if (token !== revision) return; session.markHeard(); update({ phase: 'ready' }); }
      catch { if (token === revision) update({ phase: 'error' }); }
    },
    answer(id: string) {
      if (!['playing', 'ready', 'wrong'].includes(state.phase) || !session) return;
      // The learner may answer as soon as the recording sounds; the answer stops it.
      session.markHeard();
      const result = session.answer(id); if (!result.accepted) return;
      if (state.phase === 'playing') stop();
      update({ phase: result.correct ? 'correct' : 'wrong', picked: id });
      if (!result.correct) { deps.error(); return; }
      const { results, total, attempts } = session.state, key = exerciseKey(state.screen, state.mode);
      // Intonation is saved by full rounds, so a return cannot replace a result with a partial one.
      if (state.screen === 'g2Task5' || (key === 'intonation' && results.length === total))
        deps.record(key, { completed: results.length, results, attempts }, hasAllSamples(key, state.samples));
      deps.reward();
    },
    next,
    sample(id: string, sample?: { src: string; fingerprint: string }) {
      const old = state.samples[id]; if (old) URL.revokeObjectURL(old.src);
      const samples = { ...state.samples }; delete samples[id]; if (sample) samples[id] = sample;
      update({ samples, notice: !sample || exercises[exerciseKey(state.screen, state.mode)]?.samples !== 'optional' ? ''
        : hasAllSamples(exerciseKey(state.screen, state.mode), samples) ? 'ready' : 'partial' });
      reset();
    },
    rejectSample(notice: 'duplicate' | 'silence' | 'file') { update({ notice }); },
    clearSamples() { Object.values(state.samples).forEach(s => URL.revokeObjectURL(s.src)); update({ samples: {}, notice: exercises[exerciseKey(state.screen, state.mode)]?.samples === 'optional' ? 'default' : '', sampleVersion: state.sampleVersion + 1 }); reset(); },
  };
}
export type ChoiceStore = ReturnType<typeof createChoiceStore>;
