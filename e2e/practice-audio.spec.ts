import type { AudioWindow, TtsResult } from '../src/features/practice/audio/types';
import { test, expect } from './fixtures';

type AudioProbe = AudioWindow & {
  showScreen(id: string): void;
  stopAllAppAudio(): void;
  _activeAudios: HTMLAudioElement[];
  audioResult?: TtsResult;
  audioEnded: number;
  audioReady: number;
};
const errors = new WeakMap<import('@playwright/test').Page, string[]>();

test.beforeEach(async ({ page }) => {
  const messages: string[] = []; errors.set(page, messages);
  page.on('pageerror', error => messages.push(error.message));
  await page.addInitScript(() => {
   
    localStorage.setItem('profileLang', 'kk'); localStorage.setItem('locale', 'kk');
  });
  await page.goto('/');
  await page.locator('#curriculumCatalog h1').click();
  await page.evaluate(() => {
    const app = window as AudioProbe;
    app.stopAllAppAudio(); app.audioEnded = 0; app.audioReady = 0;
  });
});

test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

test('shared TTS plays a bundled voice to completion and cancels an interrupted replay', async ({ page }) => {
  await page.evaluate(() => {
    const app = window as AudioProbe;
    void app.appTts!.speakText('алма', 'kk-KZ', {
      waitUntilEnd: true, onEnd: () => { app.audioEnded++; },
    }).then(result => { app.audioResult = result; });
  });
  await expect.poll(() => page.evaluate(() => {
    const app = window as AudioProbe;
    return app._activeAudios.some(audio => audio.currentSrc.includes('/kk-human/') && audio.currentTime > 0 && !audio.paused && !audio.muted);
  })).toBe(true);
  await expect.poll(() => page.evaluate(() => (window as AudioProbe).audioEnded)).toBe(1);
  const completed = await page.evaluate(() => {
    const app = window as AudioProbe, result = app.audioResult;
    return result?.ok ? { ok: result.ok, static: result.static, ended: result.audioEl.ended, active: app._activeAudios.includes(result.audioEl) } : result;
  });
  expect(completed).toEqual({ ok: true, static: true, ended: true, active: false });

  await page.evaluate(() => {
    const app = window as AudioProbe;
    app.audioResult = undefined;
    void app.appTts!.speakText('алма', 'kk-KZ', {
      waitUntilEnd: true, onEnd: () => { app.audioEnded++; },
    }).then(result => { app.audioResult = result; });
  });
  await expect.poll(() => page.evaluate(() => (window as AudioProbe)._activeAudios.some(audio => audio.currentTime > .05 && !audio.paused))).toBe(true);
  const playing = await page.evaluateHandle(() => (window as AudioProbe).appTts!.ensureAudioEl());
  await page.evaluate(() => (window as AudioProbe).showScreen('grade0Menu'));
  await expect.poll(() => page.evaluate(() => (window as AudioProbe).audioResult)).toEqual({ ok: false, reason: 'cancelled' });
  expect(await playing.evaluate(audio => ({ paused: audio.paused, time: audio.currentTime }))).toEqual({ paused: true, time: 0 });
  expect(await page.evaluate(() => (window as AudioProbe).audioEnded)).toBe(1);
});

test('text without a bundled recording is not spoken and never reaches a server', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) requests.push(request.url()); });
  const result = await page.evaluate(async () => {
    const app = window as AudioProbe;
    return app.appTts!.speakText('Integration voice sample', 'en-US', { waitUntilEnd: true, onReady: () => { app.audioReady++; } });
  });
  expect(result).toEqual({ ok: false, reason: 'not_recorded' });
  expect(await page.evaluate(() => (window as AudioProbe).audioReady)).toBe(0);
  expect(requests).toEqual([]);
});
