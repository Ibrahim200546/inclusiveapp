import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioWindow } from '../audio/types';
import type { ScreenNavigator } from '../navigation/screenNavigator';
import { NavigationContext } from '../navigation/navigationContext';
import { createClipPlayer, findClipProblem, hasSound } from './clips';
import { SoundQuiz, type QuizClip, type QuizTexts } from './SoundQuiz';

const audios: FakeAudio[] = [];
class FakeAudio extends EventTarget {
  currentTime = 0; duration = 4; ended = false; play = vi.fn(() => Promise.resolve()); pause = vi.fn();
  constructor(public src: string) { super(); audios.push(this); }
  finish() { this.ended = true; this.dispatchEvent(new Event('ended')); }
}
beforeEach(() => { audios.length = 0; vi.stubGlobal('Audio', FakeAudio); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const clips: QuizClip[] = ['one', 'two'].map(id => ({ id, answer: id, labels: [id + '-kk', id + '-ru'], src: id + '.mp3', fallback: '🎵' }));
const empty: [string, string] = ['', ''];
const texts: QuizTexts = { title: ['Аспап', 'Инструмент'], icon: '🎵', hint: empty, group: ['Жауаптар', 'Ответы'], first: empty, playing: empty, choose: empty, again: ['Қайта тыңда', 'Послушай снова'], done: empty };

describe('sound quiz', () => {
  it('opens cards when the clip starts, repeats the listen after a mistake and rewards once per answer', async () => {
    const progress = vi.fn(() => true), { container, unmount } = render(<NavigationContext.Provider value={{ navigate: vi.fn() } as unknown as ScreenNavigator}>
      <SoundQuiz clips={clips} texts={texts} locale="kk" back="grade3Menu" onProgress={progress} /></NavigationContext.Provider>);
    const card = (id: string) => container.querySelector<HTMLButtonElement>(`[data-answer="${id}"]`)!;
    const listen = () => fireEvent.click(screen.getByRole('button', { name: 'Тыңдау / қайталау' })), submit = () => fireEvent.click(screen.getByRole('button', { name: /Жауап беру/ }));
    const end = () => act(async () => { audios.at(-1)!.finish(); });
    expect(card('one')).toBeDisabled(); listen(); expect(card('one')).toBeEnabled(); await end();
    const target = audios[0].src.replace('.mp3', ''), other = target === 'one' ? 'two' : 'one';
    fireEvent.click(card(other)); submit();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Тағы бір рет ойланып көр'); expect(screen.getByRole('button', { name: 'Қайталап көр' })).toBeVisible(); expect(card(target)).toBeDisabled(); expect(progress).not.toHaveBeenCalled();
    const later = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000);
    // An answer during the clip stops it.
    listen(); fireEvent.click(card(target)); submit(); later.mockRestore();
    expect(audios.at(-1)!.pause).toHaveBeenCalled(); await act(async () => {});
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Жарайсың'); expect(progress).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Келесі' })); expect(card(other)).toBeDisabled();
    listen(); expect(audios.at(-1)!.src).toBe(other + '.mp3'); unmount(); expect(audios.at(-1)!.pause).toHaveBeenCalled();
  });
});

describe('clips', () => {
  const app = window as AudioWindow;
  it('cancels the previous clip and reports an interrupted one', async () => {
    const player = createClipPlayer(app), first = player.play('a.mp3', vi.fn()), second = player.play('b.mp3', vi.fn());
    expect(await first).toBe('cancelled'); audios[1].dispatchEvent(new Event('pause')); expect(await second).toBe('error');
  });
  it('accepts a varying signal only', () => {
    const decoded = (value: (index: number) => number) => ({ numberOfChannels: 1, sampleRate: 1000, getChannelData: () => Float32Array.from({ length: 1000 }, (_, index) => value(index)) });
    expect(hasSound(decoded(() => .5))).toBe(false); expect(hasSound(decoded(index => index < 5 ? 1 : 0))).toBe(false); expect(hasSound(decoded(index => Math.sin(index) * .2))).toBe(true);
  });
  it('rejects unusable teacher recordings on the device', async () => {
    let duration = 2; const close = vi.fn(() => Promise.resolve());
    class Context { close = close; decodeAudioData = () => Promise.resolve({ duration, numberOfChannels: 1, sampleRate: 1000, getChannelData: () => Float32Array.from({ length: 1000 }, (_, index) => Math.sin(index)) }); }
    const digest = (_: string, bytes: ArrayBuffer) => Promise.resolve(bytes);
    const host = { AudioContext: Context, crypto: { subtle: { digest } } } as unknown as AudioWindow;
    const file = (text: string) => ({ size: text.length, arrayBuffer: () => Promise.resolve(new TextEncoder().encode(text).buffer) }) as unknown as File;
    const check = (...names: string[]) => findClipProblem(names.map(file), host, () => true);
    expect(await check('a', 'b')).toBeNull(); expect(await check('a', 'a')).toBe('duplicate'); expect(await check('')).toBe('file');
    duration = 31; expect(await check('a')).toBe('duration'); expect(close).toHaveBeenCalledTimes(3);
  });
});
