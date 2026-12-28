export type RecordingPhase = 'idle' | 'requesting' | 'recording' | 'stopping' | 'review' | 'confirmed' | 'empty' | 'error' | 'playbackError';
/** A short poem chosen by the teacher. It stays on this screen and is never saved. */
export interface Poem { lines: string[]; mode: 'lines' | 'whole' }
export function parsePoem(text: string) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  return lines.length >= 2 && lines.length <= 8 && lines.every(line => line.length <= 60) ? lines : null;
}
export const isCapturing = (phase: RecordingPhase) => ['requesting', 'recording', 'stopping'].includes(phase);

export function createTextRecordingStore(deps: {
  getStream(): Promise<MediaStream>; recorder(stream: MediaStream): MediaRecorder;
  createUrl(blob: Blob): string; revokeUrl(url: string): void; stopOtherAudio(): void; reward(): void;
}) {
  let state = { active: false, phase: 'idle' as RecordingPhase, url: '', heard: false, poem: null as Poem | null, line: 0 };
  let revision = 0, recorder: MediaRecorder | null = null;
  const listeners = new Set<() => void>();
  const update = (patch: Partial<typeof state>) => { state = { ...state, ...patch }; listeners.forEach(fn => fn()); };
  const release = () => {
    revision++;
    const old = recorder; recorder = null;
    if (old) {
      old.onstop = null; old.ondataavailable = null; old.onerror = null;
      try { if (old.state !== 'inactive') old.stop(); } finally { old.stream.getTracks().forEach(track => track.stop()); }
    }
    if (state.url) deps.revokeUrl(state.url);
  };
  const reset = () => { release(); update({ phase: 'idle', url: '', heard: false }); };
  const leavePoem = () => { if (state.poem) update({ poem: null, line: 0 }); };
  return {
    subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; },
    getSnapshot: () => state,
    open() { reset(); update({ active: true }); },
    close() { reset(); leavePoem(); update({ active: false }); },
    reset,
    /** The page may be frozen with the teacher's text on it. */
    forget() { reset(); leavePoem(); },
    setPoem(poem: Poem) { if (state.active && !isCapturing(state.phase)) { reset(); update({ poem, line: 0 }); } },
    moveLine(delta: -1 | 1) {
      const line = state.line + delta;
      if (!state.active || isCapturing(state.phase) || state.poem?.mode !== 'lines' || !state.poem.lines[line]) return;
      reset(); update({ line });
    },
    async start() {
      if (!state.active || isCapturing(state.phase)) return;
      deps.stopOtherAudio(); reset();
      const token = revision;
      update({ phase: 'requesting' });
      let stream: MediaStream | undefined;
      try {
        stream = await deps.getStream();
        if (token !== revision) { stream.getTracks().forEach(track => track.stop()); return; }
        const current = deps.recorder(stream), chunks: Blob[] = []; recorder = current;
        current.ondataavailable = event => { if (token === revision && event.data.size) chunks.push(event.data); };
        current.onerror = () => { if (token === revision) { reset(); update({ phase: 'error' }); } };
        current.onstop = () => {
          current.stream.getTracks().forEach(track => track.stop());
          if (token !== revision) return;
          recorder = null;
          if (!chunks.length) { update({ phase: 'empty' }); return; }
          update({ phase: 'review', url: deps.createUrl(new Blob(chunks, { type: current.mimeType })) });
        };
        current.start(); update({ phase: 'recording' });
      } catch {
        stream?.getTracks().forEach(track => track.stop());
        if (token === revision) { reset(); update({ phase: 'error' }); }
      }
    },
    stop() {
      if (state.phase !== 'recording' || !recorder) return;
      update({ phase: 'stopping' });
      try { recorder.stop(); } catch { reset(); update({ phase: 'error' }); }
    },
    heard(url: string) { if (state.active && state.phase === 'review' && state.url === url) update({ heard: true }); },
    playbackError(url: string) { if (state.active && state.url === url) update({ heard: false, phase: 'playbackError' }); },
    confirm() {
      if (!state.active || state.phase !== 'review' || !state.heard) return;
      update({ phase: 'confirmed', heard: false }); deps.reward();
    },
  };
}
export type TextRecordingStore = ReturnType<typeof createTextRecordingStore>;
