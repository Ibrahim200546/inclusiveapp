import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain } from '../exercise/ExerciseFrame';
import { AlphabetSheet } from '../exercise/AlphabetSheet';
import { answerColumns } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import type { AlphabetAudio } from '../runtime/reading';
import { voiceAnimals, voiceModeCopy, voiceModes, voiceModeScreen, voicePicture, type VoiceMode } from '../voiceModes/content';
import type { VoiceModeStore } from '../voiceModes/store';
import '../voiceModes/voiceModes.css';

export function VoiceModePractice({ store, alphabet }: { store: VoiceModeStore; alphabet: AlphabetAudio }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), navigator = useNavigator();
  const host = state.mode && document.getElementById(voiceModeScreen);
  if (!state.mode || !host) return null;
  const { locale } = state, mode = voiceModes[state.mode], copy = voiceModeCopy[locale];
  return createPortal(<section className="exercise voice-mode-practice" data-react-owned="true" data-i18n-managed="true" data-card-audio="true"
    lang={locale} aria-labelledby="voiceModeTitle">
    <ExerciseBar back={copy.back} onBack={() => navigator.navigate('grade0DauyspenmMenu')} destination="grade0DauyspenmMenu" />
    <ExerciseMain fitKey={[state.mode, locale, state.status].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="voiceModeTitle" locale={locale} title={copy.title} sub={copy.subtitle} />
        <div className="exercise-row"><div className="dv-modes learning-stages" role="group" aria-label={copy.modes}>{(Object.keys(voiceModes) as VoiceMode[]).map(id => <button key={id} type="button" data-mode={id}
          aria-pressed={state.mode === id} onClick={() => { if (state.mode !== id) store.start(id); }}>{voiceModes[id].icon} {voiceModes[id].title[locale]}</button>)}</div><AlphabetSheet locale={locale} audio={alphabet} /></div>
        <p className="dv-status learning-feedback" role="status" data-status={state.status} data-tone={state.status === 'error' ? 'error' : undefined}>{copy[state.status]}</p>
      </div>
      <div className="exercise-choices">
        <div id={mode.grid} className="exercise-answers dv-cards" style={answerColumns(voiceAnimals.length)}>{voiceAnimals.map(animal => {
          const playing = state.selected === animal.id && state.status === 'playing', phrase = animal.phrase[locale];
          return <div key={animal.id} className="dv-card" data-animal={animal.id} data-playing={playing}>
            <button type="button" className="exercise-answer" aria-pressed={playing} aria-label={`${playing ? copy.stop : copy.listen}: ${phrase}`}
              onClick={() => { if (playing) store.stop(); else void store.play(animal.id); }}>
              <span className={`dv-animal-frame${playing ? ' ' + mode.animation : ''}`}><img src={voicePicture(state.mode!, animal.id)} alt="" decoding="async" /></span>
              <span className="exercise-caption">{phrase}</span><span className="dv-listen" aria-hidden="true">{playing ? copy.stop : copy.listen}</span>
            </button>
          </div>;
        })}</div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={locale} tip={mode.instruction[locale]} />
  </section>, host, voiceModeScreen);
}
