import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NavigationHook, ScreenNavigator } from '../navigation/screenNavigator';
import { errorDialog, installRewards, rewardDialog } from './runtime';

type App = Window & { playSuccess?(): void; playError?(): void; showReward?: unknown };
const app = window as App;
afterEach(() => { rewardDialog.close(false); errorDialog.close(); delete app.playSuccess; delete app.playError; });

describe('shared reward and error dialogs', () => {
  it('gives one reward per answer and continues exactly once', () => {
    app.playSuccess = vi.fn(); const first = vi.fn(), second = vi.fn();
    rewardDialog.show(first); rewardDialog.show(second);
    expect(app.playSuccess).toHaveBeenCalledOnce(); expect(first).not.toHaveBeenCalled();
    rewardDialog.close(); rewardDialog.close();
    expect(first).toHaveBeenCalledOnce(); expect(second).not.toHaveBeenCalled();
  });
  it('may praise the next answer from the continuation itself', () => {
    rewardDialog.show(() => rewardDialog.show()); rewardDialog.close();
    expect(rewardDialog.getSnapshot()).toBe(true);
  });
  it('opens without sound when the effects fail', () => {
    app.playError = () => { throw new Error('blocked'); };
    errorDialog.show('.retry'); expect(errorDialog.getSnapshot()).toEqual({ open: true, returnTo: '.retry' });
  });
  it('closes both dialogs on navigation without continuing the abandoned exercise', () => {
    let hooks!: NavigationHook; const release = vi.fn();
    const dispose = installRewards({ register(value: NavigationHook) { hooks = value; return release; } } as unknown as ScreenNavigator);
    const next = vi.fn(); rewardDialog.show(next); errorDialog.show();
    hooks.leave!({ from: 'g0Task1', to: 'levelsScreen' });
    expect(next).not.toHaveBeenCalled(); expect(rewardDialog.getSnapshot()).toBe(false); expect(errorDialog.getSnapshot().open).toBe(false);
    dispose(); expect(release).toHaveBeenCalledOnce(); expect(app.showReward).toBeUndefined();
  });
});
