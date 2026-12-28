import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { chains, chainLabel, quizRounds, vowelCopy, vowels } from '../vowels/content';
import { canAnswer, type VowelSnapshot, type VowelStore } from '../vowels/store';
import { AnswerMark, AnswersLabel, ExerciseBar, ExerciseFoot, ExerciseHead, ExerciseMain, ExerciseStage, ResultButton, SoundSource, Verdict, type Result, type Tone } from '../exercise/ExerciseFrame';
import { AlphabetSheet } from '../exercise/AlphabetSheet';
import { answerColumns } from '../exercise/text';
import { useNavigator } from '../navigation/navigationContext';
import type { AlphabetAudio } from '../runtime/reading';
import '../vowels/vowels.css';

interface Props { state: VowelSnapshot; store: VowelStore; alphabet: AlphabetAudio; back(): void }

function VowelChains({ state, store, alphabet, back }: Props) {
  const { locale } = state, copy = vowelCopy[locale], pattern = chains[state.chain].pattern;
  return <>
    <ExerciseBar back={copy.back} note={copy.chainTitle} onBack={back} destination="grade0DauysShakMenu" index={state.chain} total={chains.length} />
    <ExerciseMain fitKey={[state.chain, locale, state.status].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="vowelPracticeTitle" locale={locale} title={copy.chainTitle} sub={copy.chainHint} />
        <div className="exercise-row"><div id="jat-chain-btns" className="learning-stages" role="group" aria-label={copy.chains}>{chains.map((chain, index) =>
          <button type="button" key={chain.audio} lang="kk" aria-pressed={state.chain === index} onClick={() => store.selectChain(index)}>{chainLabel(index)}</button>)}
        </div><AlphabetSheet locale={locale} audio={alphabet} /></div>
      </div>
      <div className="exercise-choices">
        <div id="jat-chain-display" className="vowel-chain-display" data-playing={state.playing === 'chain'}>
          {[pattern, [...pattern].reverse()].map((row, rowIndex) => <section key={rowIndex} className="exercise-card" aria-label={`${copy.row} ${rowIndex + 1}`}>
            <h3>{copy.row} {rowIndex + 1}</h3>
            <div className="vowel-chain-row" style={{ '--vowel-count': row.length } as CSSProperties}>{row.map((id, index) => {
              const vowel = vowels[id], active = state.cell === `${rowIndex}:${index}`;
              return <button type="button" key={index} className="vowel-cell" data-row={rowIndex} data-idx={index} data-vowel={vowel.letter}
                aria-pressed={active} aria-label={`${copy.sound} ${vowel.letter}, ${vowel.names[locale]}, ${copy.position.toLowerCase()} ${index + 1}`}
                onClick={() => void store.playCell(rowIndex, index)}>
                <span className="vowel-emoji" aria-hidden="true">{vowel.emoji}</span><strong>{vowel.letter}</strong>
              </button>;
            })}</div>
          </section>)}
        </div>
        <p role="status" className="learning-feedback" data-tone={state.status === 'error' ? 'error' : undefined}>{state.status === 'idle' ? copy.repeat : copy[state.status]}</p>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={locale} tip={copy.tip}>
      <button type="button" id="jat-play-all-btn" className="btn exercise-next" aria-pressed={!!state.playing}
        onClick={() => { if (state.playing) store.stop(); else void store.playChain(); }}>{state.playing ? copy.stop : copy.playChain}</button>
    </ExerciseFoot>
  </>;
}

function VowelQuiz({ state, store, alphabet, back, result }: Props & { result: Result }) {
  const { locale } = state, copy = vowelCopy[locale], source = useRef<HTMLButtonElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const complete = state.status === 'completed', open = canAnswer(state), playing = state.playing === 'question';
  useEffect(() => { (complete ? heading : source).current?.focus({ preventScroll: true }); }, [state.round, complete]);
  const score = <p id="dshakTapScore" className="vowel-score">⭐ {copy.score}: {state.score} / {quizRounds.length}</p>;
  if (complete) return <>
    <ExerciseBar back={copy.back} note={copy.quizTitle} onBack={back} destination="grade0DauysShakMenu" />
    <ExerciseMain fitKey={'done' + locale}><div className="exercise-lead" id="vowelQuizResult">
      <ExerciseHead id="vowelPracticeTitle" ref={heading} locale={locale} title={copy.completed} />{score}</div></ExerciseMain>
    <ExerciseFoot locale={locale} tip={copy.allRounds}>
      <button type="button" className="btn exercise-next" data-vowel-action="restart" onClick={store.restart}>{copy.restart}</button></ExerciseFoot>
  </>;
  return <>
    <ExerciseBar back={copy.back} note={copy.quizTitle} onBack={back} destination="grade0DauysShakMenu" index={state.round} total={quizRounds.length} countId="dshakTapRoundInfo" />
    <ExerciseMain fitKey={[state.round, locale, state.status].join()}>
      <div className="exercise-lead">
        <ExerciseHead id="vowelPracticeTitle" locale={locale} index={state.round} result={result} title={copy.quizTitle} sub={copy.quizHint}
          answer={vowels[quizRounds[state.round]].names[locale].toLowerCase()} retry={copy.retry} />
        <AlphabetSheet locale={locale} audio={alphabet} />
        <ExerciseStage locale={locale} state={playing ? 'playing' : state.heard ? 'listened' : 'idle'}>
          <SoundSource ref={source} id="dshakTapSoundBtn" label={playing ? copy.stop : copy.listen} state={playing ? 'playing' : state.heard ? 'listened' : 'idle'} disabled={result === 'correct'}
            onClick={() => { if (playing) store.stop(); else void store.playQuestion(); }} />
          <p id="dshakTapFeedback" className="learning-feedback" role="status" data-feedback={state.status} data-tone={state.status === 'error' ? 'error' : undefined}>
            <Verdict result={result}>{state.status === 'idle' ? copy.listen : copy[state.status]}</Verdict></p>
        </ExerciseStage>
        {score}
      </div>
      <div className="exercise-choices">
        <AnswersLabel locale={locale} locked={!open && !result} result={result} />
        <div id="dshakTapChoices" className="exercise-answers" style={answerColumns(state.choices.length)} role="group" aria-label={copy.choices}>{state.choices.map(id => {
          const tone: Tone = state.answer === id ? result : undefined;
          return <button type="button" key={id} className="exercise-answer vowel-choice" data-choice={id} data-tone={tone} disabled={!open || state.answer === id} onClick={() => store.answer(id)}>
            <span className="exercise-picture" aria-hidden="true">{vowels[id].emoji}</span><span className="exercise-caption">{vowels[id].names[locale]}</span><AnswerMark tone={tone} />
          </button>;
        })}</div>
      </div>
    </ExerciseMain>
    <ExerciseFoot locale={locale} result={result} locked={!open && !result}>
      <ResultButton locale={locale} result={result} onNext={store.next} onRetry={() => void store.playQuestion()} />
    </ExerciseFoot>
  </>;
}

export function VowelPractice({ store, alphabet }: { store: VowelStore; alphabet: AlphabetAudio }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot), navigator = useNavigator();
  if (!state.screen) return null;
  const host = document.getElementById(state.screen);
  if (!host) return null;
  const result: Result = state.status === 'correct' || state.status === 'wrong' ? state.status : undefined;
  const props = { state, store, alphabet, back: () => navigator.navigate('grade0DauysShakMenu') };
  return createPortal(<div className="exercise vowel-practice" data-result={result} data-react-owned="true" data-i18n-managed="true" data-card-audio="true" lang={state.locale}>
    {state.screen === 'g0DShakJattugu' ? <VowelChains {...props} /> : <VowelQuiz {...props} result={result} />}
  </div>, host, state.screen);
}
