import { expect, test } from './fixtures';
import { findRadialEntry, openModule } from './radial-navigation';

test('Grade 4 matches narrated story sentences to distinct accessible scenes', async ({ page }, info) => {
  test.setTimeout(110_000);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('56c67b97dedf05e33b71.mp3')) this.playbackRate = 4;
      return play.call(this);
    };
  });
  const story = '**/56c67b97dedf05e33b71.mp3';
  await page.goto('/practice?grade=4&lang=kk');
  await openModule(page, 'grade4Menu', 'comprehension');
  await (await findRadialEntry(page, 'data-lesson', 'g4-water-story-scenes')).click();
  const practice = page.locator('#curriculumPractice.active');
  const listen = practice.getByRole('button', { name: '🔊 Тыңдау', exact: true });
  const choices = practice.locator('[data-choice]');
  const picture = practice.locator('.curriculum-prompt-image');
  const next = practice.getByRole('button', { name: 'Келесі', exact: true });
  const feedback = practice.locator('.curriculum-feedback');
  await expect(choices.first()).toBeDisabled();
  await page.route(story, route => route.abort());
  await listen.click();
  await expect(feedback).toContainText('Дыбыс жүктелмеді');
  await expect(choices.first()).toBeDisabled();
  await page.unroute(story);
  const steps = [
    ['water-flowers', 'Бір күні балалар сыныптағы гүлдерге су құйды.'],
    ['repair-tap', 'Қызметкер кранды жөндеді.'],
    ['draw-poster', 'Данияр плакатқа жабық кранның суретін салды.'],
  ];
  for (const [scene, answer] of steps) {
    await expect(picture).toHaveAttribute('src', 'images/curriculum/' + scene + '.svg');
    await expect(picture).toHaveAttribute('alt', /[А-Яа-яӘәҚқ]/u);
    await expect.poll(() => picture.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    if (scene === 'water-flowers') await listen.click();
    await expect(choices.first()).toBeEnabled({ timeout: 23_000 });
    const control = choices.filter({ hasText: answer });
    await control.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
    await control.press('Enter');
    await expect(feedback).toContainText('✓ Дұрыс!');
    if (await page.locator('#rewardModal').isVisible()) await page.locator('#rewardModal button').click();
    if (scene === 'water-flowers') await page.screenshot({ path: info.outputPath('card15-story-scene.png'), fullPage: true });
    await next.click();
  }
  await expect(practice.locator('.curriculum-summary')).toContainText('Орындалды: 3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('eduCorex.curriculum.v1:guest') || '{}'));
  expect(progress['4:13:speech-comprehension:unmapped:g4-water-story-scenes']).toMatchObject({ grade: 4, completed: true });
});
