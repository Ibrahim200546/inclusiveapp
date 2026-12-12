import { expect, test, type Page } from './fixtures';
import { openGrade, openModule, findRadialEntry, returnToGrade } from './radial-navigation';

async function enter(page: Page, language: string) {
  await page.addInitScript(lang => {
    localStorage.setItem('locale', lang); localStorage.setItem('profileLang', lang);
    localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true');
  }, language);
  await page.route('**/api/tts', route => route.abort());
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const parent = await openGrade(page, 3);
  await openModule(page, parent, 'listening');
  return parent;
}

for (const [width, height] of [[320, 568], [1440, 900]]) test(`grade 3 instruments in the singer layout at ${width}px`, async ({ page }, info) => {
  test.setTimeout(110_000);
  await page.setViewportSize({ width, height });
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  const audio: string[] = [];
  await page.exposeFunction('observeInstrument', (url: string) => audio.push(url));
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/instruments/')) void (window as unknown as { observeInstrument(url: string): void }).observeInstrument(this.src);
      return play.call(this);
    };
  });
  const parent = await enter(page, 'kk');
  await (await findRadialEntry(page, 'data-activity', 'g0Task3')).click();
  const lesson = page.locator('#g0Task3.active');
  await expect(lesson.locator('.learning-wrap')).toHaveCount(0);
  await expect(lesson.locator('.singer-voices-progress')).toContainText('1 / 8');
  const cards = lesson.locator('button[data-answer]'), submit = lesson.getByRole('button', { name: 'Жауап беру' });
  await expect(cards).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    await expect(cards.nth(i).locator('img')).toHaveJSProperty('complete', true);
    expect(await cards.nth(i).locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  const listen = (await lesson.locator('.singer-voices-listen').boundingBox())!, button = (await submit.boundingBox())!;
  for (let i = 0; i < 3; i++) {
    const box = (await cards.nth(i).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(listen.y + listen.height);
    expect(box.y + box.height).toBeLessThanOrEqual(button.y);
    expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
  await expect(cards.first()).toBeEnabled({ timeout: 25_000 });
  await expect(submit).toBeDisabled();
  const source = audio.at(-1)!; expect(source).toContain('/instruments/');
  const target = source.split('/').pop()!.split('.')[0];
  await lesson.screenshot({ path: info.outputPath('g3-instruments-' + width + '.png') });

  await lesson.locator('button[data-answer]:not([data-answer="' + target + '"])').first().click();
  await submit.click();
  const wrongDialog = page.getByRole('dialog', { name: 'Қате', exact: true });
  await expect(wrongDialog).toBeVisible();
  await wrongDialog.getByRole('button').click();
  await expect(cards.first()).toBeDisabled();
  await lesson.locator('.singer-voices-listen').click();
  await expect(cards.first()).toBeEnabled({ timeout: 25_000 }); expect(audio.at(-1)).toBe(source);
  await lesson.locator('[data-answer="' + target + '"]').click();
  await submit.click();
  const reward = page.locator('#rewardModal');
  await expect(reward).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('eduCorex.learning.v1:guest') || '{}'));
  expect(saved['grade:3:table:11:recognition:instruments:standard'].results[0]).toEqual({ id: target, attempts: 2 });
  await reward.locator('button').click();
  await expect(lesson.locator('.singer-voices-progress')).toContainText('2 / 8');

  await lesson.locator('.singer-voices-back').click();
  await expect(page.locator('[data-activity="g0Task3"]')).toBeVisible();
  await expect(page.locator('#g0Task3 .g3-instruments')).toHaveCount(0);
  await returnToGrade(page, parent);
  expect(errors).toEqual([]);
});

test('grade 3 instruments: failed audio grants no credit until a successful retry', async ({ page }) => {
  await enter(page, 'ru');
  await page.route('**/sounds/instruments/*.mp3', route => route.abort());
  await (await findRadialEntry(page, 'data-activity', 'g0Task3')).click();
  const lesson = page.locator('#g0Task3.active');
  await expect(lesson.getByRole('status')).toContainText('не загрузился');
  await expect(lesson.locator('[data-answer]').first()).toBeDisabled();
  expect(await page.evaluate(() => localStorage.getItem('eduCorex.learning.v1:guest'))).toBeNull();
  await page.unroute('**/sounds/instruments/*.mp3');
  await lesson.locator('.singer-voices-listen').click();
  await expect(lesson.locator('[data-answer]').first()).toBeEnabled({ timeout: 25_000 });
});
