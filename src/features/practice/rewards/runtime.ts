import type { ScreenNavigator } from '../navigation/screenNavigator';

type Effects = Window & { playSuccess?(): void; playError?(): void };

/** One modal praise. Closing it continues the exercise that asked for it. */
function createRewardDialog() {
  let open = false, next: (() => void) | null = null;
  const listeners = new Set<() => void>();
  const publish = () => listeners.forEach(listener => listener());
  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot: () => open,
    /** A second request while the dialog is open is ignored: one answer, one reward. */
    show(onContinue?: () => void) {
      if (open) return;
      next = typeof onContinue === 'function' ? onContinue : null;
      open = true;
      try { (window as Effects).playSuccess?.(); } catch { /* The dialog works without sound. */ }
      publish();
    },
    /** `advance: false` drops the continuation, for example when the learner leaves the screen. */
    close(advance = true) {
      if (!open) return;
      const run = next; next = null; open = false; publish();
      if (advance) run?.();
    },
  };
}

/** The shared «Қате / Ошибка» dialog. `returnTo` is a control inside the active screen. */
function createErrorDialog() {
  let state = { open: false, returnTo: '' };
  const listeners = new Set<() => void>();
  const publish = () => listeners.forEach(listener => listener());
  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot: () => state,
    show(returnTo = '') {
      if (state.open) return;
      try { (window as Effects).playError?.(); } catch { /* The dialog works without sound. */ }
      state = { open: true, returnTo }; publish();
    },
    close() { if (state.open) { state = { ...state, open: false }; publish(); } },
  };
}

export const rewardDialog = createRewardDialog();
export const errorDialog = createErrorDialog();

export function installRewards(navigator: ScreenNavigator) {
  const app = window as Window & { showReward?: typeof rewardDialog.show; closeModal?: typeof rewardDialog.close; showWrongAnswer?: typeof errorDialog.show };
  app.showReward = rewardDialog.show; app.closeModal = rewardDialog.close; app.showWrongAnswer = errorDialog.show;
  // Leaving a screen must never continue its exercise on the next one.
  const release = navigator.register({ name: 'react-rewards', leave() { rewardDialog.close(false); errorDialog.close(); } });
  return () => {
    release(); rewardDialog.close(false); errorDialog.close();
    delete app.showReward; delete app.closeModal; delete app.showWrongAnswer;
  };
}
