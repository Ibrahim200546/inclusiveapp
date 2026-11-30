import { expect, test } from './fixtures';
import { findRadialEntry, openGrade, openModule } from './radial-navigation';

test('navigation, listening and both answer outcomes play their existing effects at /practice', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    localStorage.setItem('locale', 'kk');
    localStorage.setItem('profileLang', 'kk');
    window.addEventListener('playing', event => {
      const audio = event.target as HTMLAudioElement;
      const effects = (window as any).recordedEffects as string[];
      if (audio.id === 'clickSound' || audio.id === 'errorSound' || audio.id === 'successSound') effects.push(new URL(audio.currentSrc).pathname);
    }, true);
    (window as any).recordedEffects = [];
    (window as any).effectCalls = [];
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'clickSound' || this.id === 'errorSound' || this.id === 'successSound') {
        (window as any).effectCalls.push(new URL(this.src).pathname);
      }
      if (this.src.includes('/instruments/')) {
        this.playbackRate = 3;
        (window as any).lastInstrument = new URL(this.src).pathname.split('/').at(-1)?.replace(/\.mp3$/, '');
      }
      return original.call(this);
    };
  });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const click = '/original/sounds/click.mp3', error = '/original/sounds/error.mp3';
  // Media may emit 'playing' again after it buffers; count play calls for duplication,
  // and independently require that each effect starts playing.
  const effects = () => page.evaluate(() => Array.from(new Set<string>((window as any).recordedEffects)));
  const calls = () => page.evaluate(() => (window as any).effectCalls as string[]);
  const reset = async () => {
    await expect.poll(() => page.locator('#clickSound').evaluate(node => (node as HTMLAudioElement).paused)).toBe(true);
    await page.evaluate(() => { (window as any).recordedEffects.length = 0; (window as any).effectCalls.length = 0; });
  };
  const parent = await openGrade(page, 0);
  await openModule(page, parent, 'listening');
  const entry = await findRadialEntry(page, 'data-activity', 'g0Task3');
  await reset();
  await entry.focus();
  await page.keyboard.press('Enter');
  await expect.poll(effects).toEqual([click]);
  expect(await calls()).toEqual([click]);
  const lesson = page.locator('#g0Task3');
  await expect(lesson.locator('[data-answer]').first()).toBeEnabled({ timeout: 20_000 });
  await reset();
  await lesson.locator('.learning-orbit-listen').click();
  await expect(lesson.locator('[data-answer]').first()).toBeEnabled({ timeout: 20_000 });
  await expect.poll(effects).toEqual([click]);
  expect(await calls()).toEqual([click]);
  const correct = await page.evaluate(() => (window as any).lastInstrument);
  const wrong = lesson.locator(`[data-answer]:not([data-answer="${correct}"])`).first();
  await reset();
  const round = lesson.locator('.learning-wrap > p').first();
  const firstRound = await round.textContent();
  await wrong.click();
  const wrongDialog = page.getByRole('dialog', { name: 'Қате', exact: true });
  await expect(wrongDialog).toBeVisible();
  await expect(wrongDialog.getByRole('button')).toBeFocused();
  await expect.poll(async () => (await effects()).sort()).toEqual([click, error].sort());
  expect((await calls()).sort()).toEqual([click, error].sort());
  const reward = page.locator('#rewardModal');
  await expect(reward).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(wrongDialog).toBeHidden();
  await expect(round).toHaveText(firstRound!);
  await expect(lesson.locator('.learning-orbit-listen')).toBeFocused();
  await lesson.locator('.learning-orbit-listen').click();
  await expect(wrong).toBeEnabled({ timeout: 20_000 });
  await reset();
  await lesson.locator(`[data-answer="${correct}"]`).click();
  await expect(reward).toBeVisible();
  await expect.poll(effects).toContain('/original/sounds/success.mp3');
  await reward.locator('button').click();
  await expect(reward).toBeHidden();
  await expect(round).toContainText('2 / 2');
  await page.evaluate(() => (window as any).closeModal());
  await expect(round).toContainText('2 / 2');
});

test('click effect uses the same asset inside an embedded rhythm page', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).recordedClicks = [];
    // The frame uses a standalone Audio element, so observe its actual playback.
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'clickSound') this.addEventListener('playing', () => {
        (window as any).recordedClicks.push(new URL(this.currentSrc).pathname);
      }, { once: true });
      return original.call(this);
    };
  });
  await page.goto('/original/tasks/povtori_ritm.html', { waitUntil: 'domcontentloaded' });
  const button = page.locator('#listenBtn');
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => (window as any).recordedClicks))
    .toEqual(['/original/sounds/click.mp3']);
});
