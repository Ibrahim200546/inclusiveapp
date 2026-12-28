import type { ReactElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { NavigationContext } from '../navigation/navigationContext';
import { pairGroups, soundPairs } from './closeSounds';
import { MathExamples } from './MathExamples';
import { mathExamples } from './mathTasks';
import { Punctuation } from './Punctuation';
import { createLocalSpeech, sentenceChains } from './sentenceChains';
import { sentences } from './sentenceSigns';
import { stressTopics } from './stressWords';

const navigate = vi.fn();
const show = (element: ReactElement) => render(<NavigationContext.Provider value={{ navigate } as unknown as ScreenNavigator}>{element}</NavigationContext.Provider>);
afterEach(() => { cleanup(); vi.useRealTimers(); navigate.mockClear(); });

describe('lesson content', () => {
  it('has one correct answer among distinct maths cards', () => {
    for (const { task, answer, wrong } of mathExamples) {
      const [left, sign, right] = task.split(' '), a = Number(left), b = Number(right);
      expect(answer).toBe(sign === '+' ? a + b : sign === '−' ? a - b : sign === '×' ? a * b : a / b);
      expect(new Set([answer, ...wrong]).size).toBe(4);
    }
  });
  it('builds every sentence from the words of the previous one', () => {
    for (const chain of sentenceChains) chain.slice(1).forEach((sentence, index) => {
      const words = sentence.split(' '); expect(chain[index].split(' ').every(word => words.includes(word))).toBe(true);
    });
  });
  it('covers all sound pairs in three groups and marks one stressed letter per word', () => {
    expect(soundPairs).toHaveLength(31); expect(pairGroups.map(group => group.to - group.from).reduce((a, b) => a + b)).toBe(31);
    for (const { words } of stressTopics) for (const word of words) expect([...word.stressed]).toHaveLength(1);
  });
});

describe('maths examples', () => {
  it('lets the learner retry, then shows the next example and counts only first tries', () => {
    const { container } = show(<MathExamples locale="kk" />);
    const card = (value: number) => container.querySelector<HTMLButtonElement>(`[data-value="${value}"]`)!;
    fireEvent.click(card(mathExamples[0].wrong[0]));
    expect(screen.queryByRole('button', { name: 'Келесі' })).toBeNull(); expect(container.querySelector('.math-slot')).toBeEmptyDOMElement();
    fireEvent.click(card(mathExamples[0].answer));
    expect(container.querySelector('.math-slot')).toHaveTextContent('4'); expect(container.querySelector('.lesson-stats')).toHaveTextContent('Ұпай: 0');
    for (const { answer } of mathExamples.slice(1)) { fireEvent.click(screen.getByRole('button', { name: 'Келесі' })); fireEvent.click(card(answer)); }
    fireEvent.click(screen.getByRole('button', { name: 'Келесі' }));
    expect(container.querySelector('.lesson-done')).toHaveTextContent('9 / 10');
    fireEvent.click(screen.getByRole('button', { name: /Қайтадан бастау/ })); expect(container.querySelector('.math-equation')).toHaveTextContent(mathExamples[0].task); expect(container.querySelector('.lesson-stats')).toHaveTextContent('Ұпай: 0');
  });
  it('returns to the catalog', () => {
    show(<MathExamples locale="ru" />); fireEvent.click(screen.getByRole('button', { name: /Назад/ })); expect(navigate).toHaveBeenCalledWith('curriculumCatalog');
  });
});

describe('punctuation', () => {
  const current = (root: Element) => sentences.find(([text]) => root.querySelector('.punctuation-sentence')!.textContent!.startsWith(text))!;
  it('judges in place, counts first tries and moves on only when asked', () => {
    vi.useFakeTimers(); const app = window as Window & { playSuccess?(): void; playError?(): void };
    app.playSuccess = vi.fn(); app.playError = vi.fn();
    const { container, unmount } = show(<Punctuation locale="kk" />), sentence = () => container.querySelector('.punctuation-sentence')!.textContent!;
    const [text, sign] = current(container), wrong = ['?', '!', '.'].find(value => value !== sign)!;
    const root = container.querySelector('.exercise')!, choice = (value: string) => container.querySelector<HTMLButtonElement>(`[data-sign="${value}"]`)!;
    fireEvent.click(choice(wrong)); expect(root).toHaveAttribute('data-result', 'wrong'); expect(choice(wrong)).toBeDisabled(); expect(app.playError).toHaveBeenCalledOnce();
    fireEvent.click(choice(sign)); fireEvent.click(choice(sign));
    expect(root).toHaveAttribute('data-result', 'correct'); expect(app.playSuccess).toHaveBeenCalledOnce(); expect(container.querySelector('.lesson-stats')).toHaveTextContent('0 / 10');
    expect(vi.getTimerCount()).toBe(0); expect(sentence()).toBe(text + sign);
    fireEvent.click(screen.getByRole('button', { name: 'Келесі' })); expect(sentence()).not.toContain(text); expect(root).not.toHaveAttribute('data-result');
    fireEvent.click(choice(current(container)[1])); expect(container.querySelector('.lesson-stats')).toHaveTextContent('1 / 10');
    unmount(); delete app.playSuccess; delete app.playError;
  });
});

describe('device speech', () => {
  class Utterance { onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
  function setup(voices: { lang: string; localService: boolean }[]) {
    const spoken: Utterance[] = [], synth = { getVoices: () => voices, speak: (value: Utterance) => { spoken.push(value); }, cancel: vi.fn() };
    const app = { speechSynthesis: synth, SpeechSynthesisUtterance: Utterance, setTimeout: window.setTimeout.bind(window), clearTimeout: window.clearTimeout.bind(window) };
    return { speech: createLocalSpeech(app as unknown as Window & typeof globalThis), spoken, synth };
  }
  it('uses only a Kazakh voice that works on the device', async () => {
    const h = setup([{ lang: 'ru-RU', localService: true }, { lang: 'kk-KZ', localService: false }]);
    expect(await h.speech.speak('Бала')).toBe('missing'); expect(h.spoken).toHaveLength(0);
  });
  it('settles a replaced sentence and a silent engine', async () => {
    vi.useFakeTimers(); const h = setup([{ lang: 'kk-KZ', localService: true }]);
    const first = h.speech.speak('Бала'), second = h.speech.speak('Қыз');
    expect(await first).toBe('cancelled'); h.spoken[1].onend!(); expect(await second).toBe('ended');
    const silent = h.speech.speak('Құс'); await vi.advanceTimersByTimeAsync(15000); expect(await silent).toBe('error');
    expect(vi.getTimerCount()).toBe(0);
  });
});
