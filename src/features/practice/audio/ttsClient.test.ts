import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createTtsClient } from './ttsClient';
import type { AudioWindow } from './types';

function harness() {
  const audios: (HTMLAudioElement & { finish(): void })[] = [];
  vi.stubGlobal('Audio', function () {
    const audio = document.createElement('audio'); let paused = true, ended = false;
    Object.defineProperties(audio, { paused: { get: () => paused }, ended: { get: () => ended } });
    audio.play = vi.fn(async () => { paused = false; });
    audio.pause = vi.fn(() => { if (!paused) { paused = true; audio.dispatchEvent(new Event('pause')); } });
    const result = Object.assign(audio, { finish() { paused = true; ended = true; audio.dispatchEvent(new Event('ended')); } });
    audios.push(result); return result;
  });
  const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
  const client = createTtsClient(window as AudioWindow);
  return { audios, fetch, client };
}
/** Every text has a bundled recording at /<text>.mp3. */
function recordEverything() { vi.stubGlobal('getKkHumanVoiceoverAudioPath', (text: string) => `/${text}.mp3`); }
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it('prefers bundled Kazakh and Russian speech and waits for actual completion', async () => {
  const { client, audios, fetch } = harness();
  vi.stubGlobal('getKkHumanVoiceoverAudioPath', (text: string, lang: string) => lang === 'kk-KZ' ? '/kk.mp3' : '');
  vi.stubGlobal('getRuVoiceoverAudioPath', () => '/ru.mp3');
  const ended = vi.fn(); const ready = vi.fn();
  let finished = false;
  const speaking = client.speakText('Сәлем', 'kk-KZ', { waitUntilEnd: true, onEnd: ended, onReady: ready }).then(result => { finished = true; return result; });
  await Promise.resolve(); expect(finished).toBe(false); expect(ready).toHaveBeenCalledOnce();
  expect(audios[0].getAttribute('src')).toBe('/kk.mp3'); audios[0].finish();
  expect(await speaking).toMatchObject({ ok: true, static: true }); expect(ended).toHaveBeenCalledOnce();
  await client.speakText('Привет', 'ru-RU'); expect(audios[1].getAttribute('src')).toBe('/ru.mp3');
  expect(fetch).not.toHaveBeenCalled(); client.dispose();
});

it('uses only an exact bundled recording for exercises and never asks a server', async () => {
  const { client, audios, fetch } = harness();
  const maps: Pick<AudioWindow, 'getRuVoiceoverAudioPath' | 'getKkHumanVoiceoverAudioPath'> = {};
  const context = { window: maps };
  for (const file of ['ru-voiceover-map.js', 'lesson-voice-map.js']) {
    runInNewContext(readFileSync(`src/features/practice/data/${file}`, 'utf8'), context);
  }
  vi.stubGlobal('getRuVoiceoverAudioPath', maps.getRuVoiceoverAudioPath);
  // Keep the existing loose matching for UI narration, but never for this task.
  expect(maps.getRuVoiceoverAudioPath!('Кошка пьет молоко', 'ru-RU')).not.toBe('');
  for (const prompt of ['Кошка пьет молоко', 'Мальчик пнул мяч']) {
    expect(maps.getRuVoiceoverAudioPath!(prompt, 'ru-RU', { exactMatch: true })).toBe('');
    expect(await client.speakText(prompt, 'ru-RU', { exactMatch: true })).toEqual({ ok: false, reason: 'not_recorded' });
  }
  expect(audios).toHaveLength(0);
  expect(await client.speakText('Кошка', 'ru-RU', { exactMatch: true })).toMatchObject({ ok: true, static: true, path: 'sounds/ru/ui/42c41e298a1d.mp3' });
  expect(await client.speakText('Наступила осень', 'ru-RU', { exactMatch: true })).toMatchObject({ ok: true, static: true, path: 'sounds/articulation-lessons/autumn-arrived-ru.mp3' });
  expect(fetch).not.toHaveBeenCalled(); client.dispose();
});

it('stops the previous utterance when text without a recording is requested', async () => {
  const { client, audios } = harness();
  vi.stubGlobal('getKkHumanVoiceoverAudioPath', (text: string) => text === 'Бар' ? '/bar.mp3' : '');
  const first = client.speakText('Бар', 'kk-KZ', { waitUntilEnd: true });
  await vi.waitFor(() => expect(audios).toHaveLength(1));
  expect(await client.speakText('Жоқ', 'kk-KZ')).toEqual({ ok: false, reason: 'not_recorded' });
  expect(await first).toEqual({ ok: false, reason: 'cancelled' }); expect(audios).toHaveLength(1); client.dispose();
});

it('cancels old playback callbacks when the same text is spoken again', async () => {
  const { client, audios } = harness(); recordEverything(); const oldEnd = vi.fn(), newEnd = vi.fn();
  await client.speakText('Repeat', 'ru-RU', { onEnd: oldEnd });
  const second = client.speakText('Repeat', 'ru-RU', { waitUntilEnd: true, onEnd: newEnd });
  await vi.waitFor(() => expect(audios).toHaveLength(2));
  audios[0].finish(); expect(oldEnd).not.toHaveBeenCalled(); expect(newEnd).not.toHaveBeenCalled();
  audios[1].finish(); expect(await second).toMatchObject({ ok: true }); expect(newEnd).toHaveBeenCalledOnce();
  client.dispose();
});

it('returns cancellation for interrupted playback instead of crediting a completed utterance', async () => {
  const { client, audios } = harness(); recordEverything(); const ended = vi.fn();
  const speaking = client.speakText('Interrupted', 'kk-KZ', { waitUntilEnd: true, onEnd: ended });
  await vi.waitFor(() => expect(audios).toHaveLength(1)); client.stop();
  expect(await speaking).toEqual({ ok: false, reason: 'cancelled' });
  audios[0].finish(); expect(ended).not.toHaveBeenCalled(); client.dispose();
});

it('reports a broken recording as a static audio failure', async () => {
  const { client, audios } = harness(); recordEverything();
  const speaking = client.speakText('Broken', 'kk-KZ', { waitUntilEnd: true });
  await vi.waitFor(() => expect(audios).toHaveLength(1)); audios[0].dispatchEvent(new Event('error'));
  expect(await speaking).toMatchObject({ ok: false, reason: 'static_audio_failed' }); client.dispose();
});

it('does not start audio when onReady navigates away', async () => {
  const { client, audios } = harness(); recordEverything();
  const result = await client.speakText('Leave', 'kk-KZ', { onReady: () => client.stop() });
  expect(result).toEqual({ ok: false, reason: 'cancelled' }); expect(audios[0].play).not.toHaveBeenCalled(); client.dispose();
});
