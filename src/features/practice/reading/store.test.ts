import { afterEach, describe, expect, it, vi } from 'vitest';
import { createReadingStore, type ReadingIdentity, type ReadingRequest } from './store';
import type { ReadingPlayback, ReadingResult } from './playback';

function deferred<T>() {
  let resolve!: (value: T) => void, reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function setup(mode: ReadingRequest['mode'] = 'syllables') {
  let owner: ReadingIdentity = { learner: 'first', grade: 0, locale: 'kk' };
  const player = { play: vi.fn().mockResolvedValue('ended'), paths: vi.fn().mockResolvedValue('ended'), stop: vi.fn() } satisfies ReadingPlayback;
  const save = vi.fn().mockReturnValue(true);
  const store = createReadingStore({ player, save, identity: () => owner });
  const request: ReadingRequest = { mode, host: 'reading', context: 'voice', returnScreen: 'voice' };
  store.start(request);
  return { store, player, save, request, setOwner(next: Partial<ReadingIdentity>) { owner = { ...owner, ...next }; store.syncIdentity(); } };
}
afterEach(() => vi.useRealTimers());

describe('reading session ownership', () => {
  it('records listening only after completion and records teacher confirmation once', async () => {
    const { store, player, save } = setup();
    await store.preset('ТА'); store.confirm();
    expect(store.getSnapshot()?.progress).toBe('listenFirst'); expect(save).not.toHaveBeenCalled();
    const ended = deferred<ReadingResult>(); player.play.mockReturnValueOnce(ended.promise);
    const playing = store.play(0); store.confirm();
    expect(save).not.toHaveBeenCalled();
    ended.resolve('ended'); await playing;
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ grade: 0, learner: 'first' }), 'voice', { listened: true, repeatedWithTeacher: false, sample: 'та' });
    store.confirm(); store.confirm();
    expect(save).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot()).toMatchObject({ confirmed: true, progress: 'confirmed' });
    await store.preset('МА'); store.confirm();
    expect(save).toHaveBeenCalledTimes(2); expect(store.getSnapshot()?.progress).toBe('listenFirst');
  });

  it.each(['input', 'grade', 'locale', 'learner', 'close', 'stop'] as const)('ignores playback that finishes after %s changes', async change => {
    const { store, player, save, setOwner } = setup();
    await store.preset('ТА'); const ended = deferred<ReadingResult>(); player.play.mockReturnValueOnce(ended.promise);
    const playing = store.play(0);
    if (change === 'input') store.setInput('МА');
    else if (change === 'grade') setOwner({ grade: 1 });
    else if (change === 'locale') setOwner({ locale: 'ru' });
    else if (change === 'learner') setOwner({ learner: 'second' });
    else store[change]();
    ended.resolve('ended'); await playing;
    expect(save).not.toHaveBeenCalled();
    expect(store.getSnapshot()?.playing).not.toBe(true);
    expect(store.getSnapshot()?.lastSample || '').toBe('');
  });

  it('waits for each recording and settles an interrupted gap without starting another', async () => {
    vi.useFakeTimers();
    const { store, player } = setup(); await store.preset('ТА');
    const playing = store.play(); await Promise.resolve();
    expect(player.play).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(449); expect(player.play).toHaveBeenCalledTimes(1);
    store.stop(); await playing; await vi.runAllTimersAsync();
    expect(player.play).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(0);
  });

  it('never marks a failed recording as heard and allows retry', async () => {
    const { store, player, save } = setup(); await store.preset('ТА'); player.play.mockResolvedValueOnce(false);
    await store.play(0); store.confirm();
    expect(store.getSnapshot()).toMatchObject({ status: 'audioError', progress: 'listenFirst' }); expect(save).not.toHaveBeenCalled();
    await store.play(0); store.confirm(); expect(store.getSnapshot()?.confirmed).toBe(true);
  });

  it('writes the selected class/context and permits retry when storage is unavailable', async () => {
    const { store, save, setOwner, request } = setup();
    setOwner({ grade: 1 }); store.start({ ...request, context: 'breathing' }); await store.preset('ПА'); await store.play(0);
    save.mockReturnValueOnce(false); store.confirm(); expect(store.getSnapshot()?.progress).toBe('unsaved');
    store.confirm(); expect(store.getSnapshot()?.progress).toBe('confirmed');
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ grade: 1 }), 'breathing', expect.objectContaining({ sample: 'па', repeatedWithTeacher: true }));
  });

  it('retains drafts for returning to a screen but clears them on account changes while closed', async () => {
    const { store, request, setOwner } = setup('words'); await store.preset('Балалар'); store.close();
    store.start(request); expect(store.getSnapshot()?.rows).toEqual([['Ба'], ['Ба', 'ла'], ['Ба', 'ла', 'лар']]);
    store.close(); setOwner({ learner: 'second' }); store.start(request);
    expect(store.getSnapshot()).toMatchObject({ input: '', rows: [], lastSample: '' });
  });
});

describe('sentence pyramid', () => {
  it('grows a typed sentence word by word and supports spaces while typing', () => {
    const { store } = setup('sentences');
    store.setInput('Бала '); expect(store.getSnapshot()?.input).toBe('Бала ');
    store.setInput('Бала кітап оқыды'); store.generate();
    expect(store.getSnapshot()?.rows).toEqual([['Бала'], ['Бала', 'кітап'], ['Бала', 'кітап', 'оқыды']]);
    expect(store.getSnapshot()?.status).toBe('');
  });
  it('builds one row from a single word and says when a text has no recording', async () => {
    const { store, player } = setup('sentences'); player.play.mockResolvedValueOnce('missing').mockResolvedValueOnce('error');
    store.preset('Бала');
    expect(store.getSnapshot()).toMatchObject({ rows: [['Бала']], status: '' });
    await store.play(); expect(store.getSnapshot()).toMatchObject({ status: 'notRecorded', playing: false });
    await store.play(); expect(store.getSnapshot()?.status).toBe('audioError');
    store.setInput('Бала ойнады'); expect(store.getSnapshot()?.status).toBe('');
  });
});
