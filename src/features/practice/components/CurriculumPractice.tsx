import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { CurriculumStore } from '../curriculum/store';
import { useActiveScreen } from '../navigation/navigationContext';
import { MenuScreen } from '../menu/MenuScreen';
import { menuScreen } from '../menus/screens';
import type { AlphabetAudio } from '../runtime/reading';
import { CurriculumLesson } from './curriculum/CurriculumLesson';

export function CurriculumPractice({ store, alphabet }: { store: CurriculumStore; alphabet: AlphabetAudio }) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const active = useActiveScreen();
  const catalog = document.getElementById(menuScreen), practice = document.getElementById('curriculumPractice');
  if (!catalog || !practice) throw new Error('Curriculum roots are missing');
  return <>
    {createPortal(<MenuScreen store={store} snapshot={snapshot} active={active === menuScreen} alphabet={alphabet} />, catalog)}
    {snapshot.practice?.active && createPortal(<CurriculumLesson practice={snapshot.practice} store={store} locale={snapshot.locale} />, practice)}
  </>;
}
