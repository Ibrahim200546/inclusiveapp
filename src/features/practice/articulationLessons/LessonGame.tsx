import { useEffect, useId, useRef } from 'react';
import { AnswerMark, AnswersLabel, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, ResultButton, SoundSource, Verdict, type Result } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import { animalScene, autumnScene } from './GameScenes';
import { autumnCopy, autumnRounds, lessonCopy, qCopy, qScenes, type AutumnScene } from './content';
import type { LessonSnapshot, LessonStore } from './store';

const missing = (letter: string) => letter === 'Қ' || letter === 'қ';

/** «Жоғалған Қ» and «Күзгі оқиға»: three pictures with a recording. The picture is enough to answer, so the answers are always open. */
export function LessonGame({ state, store }: { state: LessonSnapshot; store: LessonStore }) {
  const id = 'game-' + useId().replace(/:/g, ''), navigator = useNavigator();
  const root = useRef<HTMLElement>(null), listen = useRef<HTMLButtonElement>(null);
  const { locale, completed, solved } = state, animal = state.screen === 'g0QSoundAdventure', prefix = animal ? 'qsa' : 'asg';
  const q = qCopy[locale], autumn = autumnCopy[locale], copy = animal ? { ...q, done: q.completed, doneText: q.completedText } : autumn;
  const feedback = state.feedback === 'unavailable' ? animal ? q.speechUnavailable : autumn.unavailable
    : state.feedback === 'wrong' ? animal ? q.wrong : autumn.retry : state.feedback === 'right' ? animal ? q.right : autumn.correct : '';
  useEffect(() => {
    if (completed) root.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    else if (!solved) listen.current?.focus({ preventScroll: true });
  }, [state.round, solved, completed]);
  const scene = qScenes[state.round], round = autumnRounds[state.round], right = animal ? 'Қ' : round.key;
  const result: Result = completed ? undefined : solved ? 'correct' : state.feedback === 'wrong' ? 'wrong' : undefined;
  return <section ref={root} id={animal ? 'artQGame' : 'artAutumnGame'} className={`exercise picture-game ${prefix}-root`} data-react-owned="true" data-i18n-managed="true" data-card-audio="true"
    lang={locale} data-result={result} data-solved={solved} data-completed={completed} aria-labelledby={animal ? 'artGameTitle' : 'artAutumnTitle'}>
    <ExerciseBar back={lessonCopy[locale].back} onBack={() => navigator.navigate('grade0DauysShakMenu')} destination="grade0DauysShakMenu" index={state.round} total={qScenes.length} countClass={`${prefix}-counter`} />
    <ExerciseMain fitKey={[state.round, locale, solved, completed, state.feedback].join()}>
      <div className="exercise-lead">
        <ExerciseHead id={animal ? 'artGameTitle' : 'artAutumnTitle'} locale={locale} index={completed ? undefined : state.round} result={result} title={completed ? copy.done : copy.title}
          sub={completed ? copy.doneText : copy.intro} answer={animal ? scene.word : autumn[`${round.key}Option`].toLowerCase()} />
        {completed ? animal
          ? <svg className="game-badge" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 63l-8 48 26-10 13 15 13-49" fill="#4793af"/><path d="M71 66l13 48 10-15 22 7-17-44" fill="#326d8d"/><circle cx="61" cy="47" r="42" fill="#f0c46b" stroke="#d9a849" strokeWidth="5"/><circle cx="61" cy="47" r="32" fill="#ffde8a"/><path d="M61 23l7 15 16 2-12 12 3 17-14-8-15 8 3-17-12-12 17-2Z" fill="#fff"/></svg>
          : <svg className="game-badge" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53" fill="#f5dfaa"/><circle cx="60" cy="60" r="44" fill="#fff3d5"/><path d="M59 28l5 17 16-7-5 17 18 5-17 9 4 19-19-6-14 14-1-21-20-7 17-11-3-19 16 6Z" fill="#d69a4c"/><path d="M42 91q17-26 32-42" stroke="#976b38" strokeWidth="3" fill="none" strokeLinecap="round"/></svg>
          : <div className="exercise-card game-card">
            <figure className="game-scene">{animal ? animalScene(scene.key, `${id}-${state.round}`, q[`${scene.key}Scene`])
              : autumnScene(round.key, `${id}-${state.round}`, autumn[`${round.key}Scene`])}</figure>
            <div className="game-task">
              {animal ? <div className="qsa-word" role="img" lang="kk" aria-label={solved ? scene.word : Array.from(scene.word).map(letter => missing(letter) ? q.blank : letter).join(' ')}>
                {Array.from(scene.word).map((letter, index) => <span key={index} aria-hidden="true" className={missing(letter) ? `qsa-missing${solved ? ' qsa-revealed' : ''}` : undefined}>
                  {missing(letter) && !solved ? '?' : letter}</span>)}</div> : <p className="asg-sentence">{autumn[round.key]}</p>}
              <SoundSource ref={listen} label={state.listening ? copy.listening : copy.listen} state={state.listening ? 'playing' : 'idle'} disabled={state.listening} onClick={() => void store.listen()} />
              <p className={`learning-feedback ${prefix}-status`} role="status" data-tone={state.feedback === 'unavailable' ? 'error' : undefined}>
                <Verdict result={state.feedback === 'unavailable' ? undefined : result}>{feedback}</Verdict></p>
            </div>
          </div>}
      </div>
      {!completed && <div className="exercise-choices">
        <AnswersLabel locale={locale} locked={false} result={result} />
        <div className="exercise-answers" role="group" aria-label={copy.choose} style={answerColumns(state.choices.length)}>
          {state.choices.map(choice => {
            const tone = solved ? choice === right ? 'correct' : undefined : result === 'wrong' && choice === state.chosen ? 'wrong' : undefined;
            return <button type="button" key={choice} className={`exercise-answer${animal ? '' : ' game-answer'}`} data-letter={animal ? choice : undefined} data-choice={animal ? undefined : choice}
              data-plain={animal || undefined} data-short={animal || undefined} data-tone={tone} disabled={solved} onClick={() => store.answer(choice)}>
              {animal ? choice : <>{autumnScene(choice as AutumnScene, `${id}-choice-${state.round}-${choice}`, '', true)}
                <span className="exercise-caption">{autumn[`${choice as AutumnScene}Option`]}</span></>}<AnswerMark tone={tone} /></button>;
          })}
        </div>
      </div>}
    </ExerciseMain>
    <ExerciseFoot locale={locale} result={result} tip={completed ? copy.done : copy.choose}>
      {completed ? <button type="button" className="btn exercise-next" data-action="reset" onClick={store.reset}>{copy.replay}</button>
        : <ResultButton locale={locale} result={result} onNext={store.next} onRetry={() => void store.listen()} />}
    </ExerciseFoot>
  </section>;
}
