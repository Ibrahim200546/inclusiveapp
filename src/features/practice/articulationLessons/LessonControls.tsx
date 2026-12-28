import { useEffect, useState } from 'react';
import { ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain } from '../exercise/ExerciseFrame';
import { useNavigator } from '../navigation/navigationContext';
import { exercises, lessonCopy } from './content';
import { phases } from './animation';
import { LessonScene } from './LessonScene';
import type { LessonSnapshot, LessonStore } from './store';

/** «Артикуляция»: a drawn mouth shows the movement; the child repeats it. */
export function LessonControls({ state, store }: { state: LessonSnapshot; store: LessonStore }) {
  const navigator = useNavigator();
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const changed = () => setReducedMotion(media.matches);
    media.addEventListener('change', changed); return () => media.removeEventListener('change', changed);
  }, []);
  useEffect(() => {
    if (!state.playing) return;
    let frame = 0, previous = 0;
    const tick = (now: number) => {
      if (document.hidden || !store.getSnapshot().playing) return;
      if (previous) store.advance(now - previous);
      previous = now; frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [store, state.playing, state.selected]);
  const copy = lessonCopy[state.locale], lesson = copy[state.selected];
  const phase = phases[state.selected][Math.min(3, Math.floor(state.progress * 4))];
  const index = exercises.indexOf(state.selected);
  const steps = <ol className="movement-steps">{lesson.steps.map(step => <li key={step}>{step}</li>)}</ol>;
  return <section className="exercise movement-lesson" data-react-owned="true" data-i18n-managed="true" lang={state.locale} aria-labelledby="artModuleTitle">
    <ExerciseBar back={copy.back} note={copy.title} onBack={() => navigator.navigate('grade0DauysShakMenu')} destination="grade0DauysShakMenu" index={index} total={exercises.length} />
    <ExerciseMain fitKey={[state.locale, state.selected].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="artModuleTitle" locale={state.locale} index={index} title={lesson.title} sub={lesson.hint} />
        <div className="exercise-row">
          <div className="learning-stages" role="group" aria-label={copy.title}>{exercises.map(exercise => <button type="button" key={exercise} data-art-lesson={exercise}
            aria-pressed={state.selected === exercise} onClick={() => store.select(exercise)}>{copy[exercise].title}</button>)}</div>
          <div className="exercise-tools movement-help"><details><summary>{copy.steps}</summary><div className="exercise-sheet">{steps}</div></details></div>
        </div>
        <div className="exercise-card movement-guide"><h3>{copy.steps}</h3>{steps}</div>
      </div>
      <div className="exercise-choices">
        <div className="exercise-card movement-stage">
          <div id="artModuleStage"><LessonScene exercise={state.selected} progress={state.progress}
            reducedMotion={reducedMotion} label={lesson.title} description={lesson.steps.join(' ')} /></div>
          <p className="learning-feedback" aria-live="polite"><span className="exercise-sr-only">{copy.phase}: </span><span id="artModulePhase">{copy.phases[phase]}</span></p>
          <div className="movement-time">
            <label><span className="exercise-sr-only">{copy.progress}</span><input type="range" id="artModuleProgress" min="0" max="100" step="0.1"
              value={state.progress * 100} onChange={event => store.seek(Number(event.target.value) / 100)} /></label>
            <label><span className="exercise-sr-only">{copy.speed}</span><select id="artModuleSpeed" value={state.speed} onChange={event => store.setSpeed(Number(event.target.value))}>
              <option value="0.5">{copy.slow}</option><option value="0.75">0.75×</option><option value="1">{copy.normal}</option>
            </select></label>
          </div>
        </div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={state.locale} tip={copy.tip}>
      <button type="button" id="artModuleRestart" className="btn btn-secondary" onClick={store.restart}>{copy.restart}</button>
      <button type="button" id="artModulePlay" className="btn exercise-next" aria-pressed={state.playing} onClick={state.playing ? store.pause : store.play}>{state.playing ? copy.pause : copy.play}</button>
    </ExerciseFoot>
  </section>;
}
