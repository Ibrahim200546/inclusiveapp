import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { LessonControls } from '../articulationLessons/LessonControls';
import { LessonGame } from '../articulationLessons/LessonGame';
import type { LessonStore } from '../articulationLessons/store';
import '../articulationLessons/lessons.css';

export function ArticulationLessons({ store }: { store: LessonStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const host = state.screen && document.getElementById(state.screen);
  if (!host) return null;
  const Lesson = state.screen === 'g0ArticulationLessons' ? LessonControls : LessonGame;
  return createPortal(<Lesson state={state} store={store} />, host, state.screen);
}
