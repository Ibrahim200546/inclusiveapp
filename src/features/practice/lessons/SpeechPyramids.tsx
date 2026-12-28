import { useEffect, useMemo, useState } from 'react';
import { ExerciseFoot } from '../exercise/ExerciseFrame';
import { answerColumns } from '../exercise/text';
import type { Locale } from '../learning/content';
import { LessonScreen } from './LessonScreen';
import { localized } from './localized';
import { createLocalSpeech, sentenceChains, type SpeechResult } from './sentenceChains';

const statuses: Record<SpeechResult | 'playing', [string, string]> = {
  playing: ['Тыңдаңыз…', 'Слушайте…'], ended: ['', ''],
  error: ['Дыбыс ойналмады. Қайта тыңдап көріңіз.', 'Не удалось воспроизвести звук. Попробуйте ещё раз.'],
  missing: ['Бұл құрылғыда жергілікті қазақша дауыс жоқ. Сөйлемді мәтіннен оқуға болады.', 'На устройстве нет локального казахского голоса. Предложение можно прочитать на экране.'],
};

/** «Сөйлем құрау»: a sentence grows word by word. */
export function SpeechPyramids({ locale }: { locale: Locale }) {
  const text = localized(locale), speech = useMemo(() => createLocalSpeech(window), []);
  const [selected, setSelected] = useState(-1), [step, setStep] = useState(0);
  const [speaking, setSpeaking] = useState<number | null>(null), [status, setStatus] = useState<keyof typeof statuses>('ended');
  const chain = sentenceChains[selected];
  useEffect(() => {
    const silence = () => { speech.stop(); setSpeaking(null); setStatus('ended'); };
    const hidden = () => { if (document.hidden) silence(); };
    document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', silence);
    return () => { document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', silence); speech.stop(); };
  }, [speech]);
  async function say(chainIndex: number, index: number) {
    const pending = speech.speak(sentenceChains[chainIndex][index]);
    setSpeaking(index); setStatus('playing');
    const result = await pending;
    // A newer sentence has already taken over the screen.
    if (result === 'cancelled') return;
    setSpeaking(null); setStatus(result);
  }
  function stop() { speech.stop(); setSpeaking(null); setStatus('ended'); }
  function show(chainIndex: number, index: number) { setSelected(chainIndex); setStep(index); void say(chainIndex, index); }
  const last = Boolean(chain) && step === chain.length - 1;
  const words = (className: string) => sentenceChains.map((item, index) => <button key={item[0]} type="button" className={className} lang="kk" aria-pressed={index === selected} data-chain={index}
    onClick={() => show(index, 0)}>{item[0]}</button>);
  return <LessonScreen title={text('Сөйлемді өсір!', 'Собери предложение!')} note={text('Сөйлем құрау', 'Составляем предложения')} locale={locale} className="speech-pyramids"
    numbered={false} index={chain && step} total={chain?.length} fitKey={`${selected}:${step}:${status}`}
    sub={chain ? text('Жолды басып тыңда да, қайтала.', 'Нажми на строку, послушай и повтори.') : text('Бірінші сөзді таңда.', 'Выбери первое слово.')}
    lead={<>{chain && <div className="learning-stages" role="group" aria-label={text('Сөйлемдерді таңдау', 'Выбор предложения')}>{words('')}</div>}
      <p className="speech-pyramids-status" role="status">{text(...statuses[status])}</p></>}
    foot={<ExerciseFoot locale={locale} tip={chain ? text('Жаңа сөз түспен белгіленген.', 'Новое слово выделено цветом.') : text('Әр қадамда бір сөз қосылады.', 'С каждым шагом добавляется слово.')}>
      {speaking !== null && <button type="button" className="btn btn-secondary" onClick={stop}>{text('Тоқтату', 'Остановить')}</button>}
      <button type="button" className="btn exercise-next speech-pyramids-next" disabled={!chain} onClick={() => show(selected, (step + 1) % chain.length)}>{last ? text('Қайтадан', 'Сначала') : text('Келесі', 'Дальше')}</button></ExerciseFoot>}>
    {!chain ? <div className="exercise-answers" style={answerColumns(sentenceChains.length)} role="group" aria-label={text('Сөйлемдерді таңдау', 'Выбор предложения')}>{words('exercise-answer')}</div>
      : <ol className="exercise-card speech-pyramids-rows">{chain.slice(0, step + 1).map((sentence, index) => {
        const previous = (chain[index - 1] ?? '').split(' ');
        return <li key={sentence}><button type="button" lang="kk" aria-label={sentence} className={speaking === index ? 'is-speaking' : undefined} onClick={() => void say(selected, index)}>
          {sentence.split(' ').map(word => previous.includes(word) ? <span key={word}>{word}</span> : <mark key={word}>{word}</mark>)}</button></li>;
      })}</ol>}
  </LessonScreen>;
}
