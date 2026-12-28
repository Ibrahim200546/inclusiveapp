import { createTextRecordingStore } from '../textRecording/store';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import type { GradeStore } from '../menus/gradeStore';
import type { AudioWindow } from '../audio/types';

export function installTextRecording(navigator: ScreenNavigator, grades: GradeStore, stopOtherAudio: () => void, app = window as AudioWindow & { playSuccess?(): void }) {
  const store = createTextRecordingStore({
    getStream: () => app.navigator.mediaDevices.getUserMedia({ audio: true }), recorder: stream => new MediaRecorder(stream),
    createUrl: blob => URL.createObjectURL(blob), revokeUrl: url => URL.revokeObjectURL(url),
    stopOtherAudio, reward: () => app.playSuccess?.(),
  });
  const previous = app.stopReading; app.stopReading = store.reset;
  const releaseNavigation = navigator.register({ name: 'react-text-recording', leave: store.close,
    enter({ to }) { if (to === 'g4Task3') store.open(); },
  });
  let grade = grades.getSnapshot().current;
  const sync = () => {
    const nextGrade = grades.getSnapshot().current;
    if (grade !== nextGrade) store.reset();
    grade = nextGrade;
  };
  const releaseGrade = grades.subscribe(sync);
  const hidden = () => { if (app.document.hidden) store.reset(); };
  app.document.addEventListener('visibilitychange', hidden); app.addEventListener('pagehide', store.forget);
  return { store, dispose() {
    releaseNavigation(); releaseGrade(); store.close(); app.stopReading = previous;
    app.document.removeEventListener('visibilitychange', hidden); app.removeEventListener('pagehide', store.forget);
  } };
}
