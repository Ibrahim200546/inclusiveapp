import { acceptMistake, acceptPraise, expect, openEntry, selectJunior, test, type Page } from './fixtures';

async function openDance(page: Page, grade: number) {
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'ru'); localStorage.setItem('locale', 'ru');
   
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await selectJunior(page, String(grade));
  await openEntry(page, 'g0Task5', 'listening');
  return page.locator('#g0Task5');
}

for (const grade of [0, 1]) test('waltz and march retain targets, attempts and grade ' + grade, async ({ page }, info) => {
  test.setTimeout(85_000);
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  const sources: string[] = [];
  await page.exposeFunction('observedRhythm', (url: string) => sources.push(url));
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/sounds/rhythm/')) void (window as unknown as { observedRhythm(url: string): void }).observedRhythm(this.src);
      return play.call(this);
    };
  });
  await page.setViewportSize(grade ? { width: 1440, height: 900 } : { width: 320, height: 568 });
  const lesson = await openDance(page, grade);
  const choices = lesson.locator('[data-answer]');
  await expect(choices).toHaveCount(2);
  await expect(lesson.getByRole('heading')).toHaveText('Вальс или марш?');
  for (let round = 0; round < 2; round++) {
    await expect.poll(() => sources.length).toBe(round ? 3 : 1);
    await expect(choices.first()).toBeEnabled();
    const current = sources.at(-1)!;
    expect(current).toMatch(/\/(march|vals)\.mp3$/);
    const target = current.endsWith('/march.mp3') ? 'march' : 'waltz';
    if (round === 0) {
      await lesson.locator('[data-answer]:not([data-answer="' + target + '"])').click();
      await acceptMistake(page);
      // A second answer within 350 ms counts as a double tap.
      await page.waitForTimeout(400);
      await lesson.getByRole('button', { name: /Слушать ещё раз/ }).click();
      await expect.poll(() => sources.length).toBe(2);
      await expect(choices.first()).toBeEnabled();
      expect(sources.at(-1)).toBe(current);
      await lesson.screenshot({ path: info.outputPath('dance-grade-' + grade + '.png') });
    }
    const correct = lesson.locator('[data-answer="' + target + '"]');
    await correct.focus(); await page.keyboard.press('Enter');
    await expect(choices.first()).toBeDisabled();
    await acceptPraise(page);
  }
  expect(new Set(sources).size).toBe(2);
  await expect(lesson.locator('.learning-summary')).toContainText('Выполнено: 2. Попыток: 3.');
  const data = await page.evaluate(() => JSON.parse(localStorage.getItem('eduCorex.learning.v1:guest') || '{}'));
  expect(data['grade:' + grade + ':table:' + (grade === 0 ? 5 : 7) + ':listening:dance']).toMatchObject({
    grade, completed: 2, attempts: 3, results: [{ attempts: 2 }, { attempts: 1 }],
  });
  expect(errors).toEqual([]);
});

test('missing dance audio can be retried and does not unlock answers', async ({ page }) => {
  await page.route('**/sounds/rhythm/*.mp3', route => route.abort());
  const lesson = await openDance(page, 1);
  const answer = lesson.locator('[data-answer]').first();
  await expect(lesson.getByRole('status').first()).toContainText('не загрузился');
  await expect(answer).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem('eduCorex.learning.v1:guest'))).toBeNull();
  await page.unroute('**/sounds/rhythm/*.mp3');
  await lesson.getByRole('button', { name: /Слушать ещё раз/ }).click();
  await expect(answer).toBeEnabled({ timeout: 15_000 });
  await lesson.getByRole('button', { name: /Слушать ещё раз/ }).click();
  await lesson.getByRole('button', { name: /Назад/ }).click();
  await expect(page.locator('#curriculumCatalog [data-activity="g0Task5"]')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { _activeAudios: HTMLAudioElement[] })._activeAudios.filter(audio => !audio.paused && audio.currentSrc.includes('/rhythm/')).length)).toBe(0);
});
