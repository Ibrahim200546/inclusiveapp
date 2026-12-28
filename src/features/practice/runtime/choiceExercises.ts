import { createChoicePlayback } from '../choiceExercises/playback';
import { createChoiceStore } from '../choiceExercises/store';
import { choiceScreenIds } from '../choiceExercises/content';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import type { ProgressScope } from '../learning/progress';
import type { AudioWindow } from '../audio/types';
export function installChoiceExercises(navigator: ScreenNavigator, app = window as AudioWindow & { playSuccess?(): void; playError?(): void;
  CorexGrades?: { recordListening(objective: string, result: Record<string, unknown>, scope?: ProgressScope): boolean } }) {
  const playback = createChoicePlayback(app);
  const store = createChoiceStore({ ...playback, reward: () => app.playSuccess?.(), error: () => app.playError?.(),
    record(mode, result, teacher) {
      // Table 12 (phonetics) shares objective numbers with table 11 (listening).
      if (mode === 'intonation') app.CorexGrades?.recordListening(teacher ? '3.1.1.2:teacher' : '3.1.1.2', result, { grade: 3, table: 12 });
      else app.CorexGrades?.recordListening(mode === 'claps' ? '2.1.1.19' : `2.1.1.4:${mode}`, result, { grade: 2, program: 'legacy-grade-two' });
    } });
  app.stopChoicePractice = store.pause; app.stopChoiceSynthesis = playback.stopSynthesis;
  const release = navigator.register({ name: 'react-choice-exercises', leave: store.close, enter: ({ to }) => { if (choiceScreenIds.includes(to)) store.open(to); } });
  const hidden = () => { if (document.hidden) store.pause(); };
  app.addEventListener('pagehide', store.pause); document.addEventListener('visibilitychange', hidden);
  return { store, dispose() { release(); store.clearSamples(); store.close(); delete app.stopChoicePractice; delete app.stopChoiceSynthesis; app.removeEventListener('pagehide', store.pause); document.removeEventListener('visibilitychange', hidden); } };
}
