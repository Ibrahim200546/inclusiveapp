import { test, expect } from './fixtures';
import { findRadialEntry, openModule, tryFindRadialEntry } from './radial-navigation';

test('Grade 2 speech: punctuation radial layout, first-try score, reward continuation and replay', async ({ page }) => {
  test.setTimeout(80_000);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => { Math.random = () => 0.999; });
  await page.goto('/practice?grade=2&lang=kk');
  await openModule(page, 'grade2Menu', 'speech');
  const entry = await findRadialEntry(page, 'data-lesson', 'g2-punctuation');
  await entry.click();
  const exercise = page.locator('#g2Punctuation.active');
  const sentence = exercise.locator('.g2-punctuation-sentence');
  const choice = (sign: string) => exercise.locator(`[data-sign="${sign}"]`);
  const error = page.locator('#errorModal');
  const reward = page.locator('#rewardModal');
  await expect(sentence).toHaveText('Атың кім');
  const [top, right, left, center] = await Promise.all([choice('?'), choice('!'), choice('.'), sentence].map(control => control.boundingBox()));
  expect(top!.y + top!.height).toBeLessThan(center!.y);
  expect(right!.y).toBeGreaterThan(center!.y + center!.height);
  expect(left!.x + left!.width).toBeLessThan(right!.x);
  expect(await exercise.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(320);
  await choice('.').click();
  await expect(error).toBeVisible();
  await expect(error.getByRole('heading')).toHaveText('Қате');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('profile-language-change', { detail: { lang: 'kk' } })));
  await error.getByRole('button').click();
  await expect(choice('.')).toBeDisabled();
  await expect(choice('?')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(reward).toBeVisible();
  // Do not click Continue in round one: prove the shared modal auto-advances.
  await expect(sentence).toHaveText('Күн жарқырап тұр');
  await expect(exercise.getByRole('status')).toHaveText('Бірінші әрекетте: 0 / 10');
  const expected = [
    ['Күн жарқырап тұр', '.'], ['Алақай, біз жеңдік', '!'],
    ['Қоян қайда тұрады', '?'], ['Менде әдемі доп бар', '.'],
    ['Неткен әдемі гүл', '!'], ['Сен ертегілерді жақсы көресің бе', '?'],
    ['Анам кітап оқып отыр', '.'], ['Ой, қандай қатты дыбыс', '!'],
    ['Сабақ қашан басталады', '?'],
  ];
  for (const [prompt, sign] of expected) {
    await expect(sentence).toHaveText(prompt);
    await choice(sign).click();
  }
  await expect(exercise.getByRole('status')).toHaveText('Бірінші әрекетте: 9 / 10');
  await expect(exercise.getByRole('heading')).toHaveText('Жарайсың!');
  await exercise.getByRole('button', { name: 'Қайта ойнау' }).click();
  await expect(exercise.getByRole('status')).toHaveText('Бірінші әрекетте: 0 / 10');
  await exercise.getByRole('button', { name: /Артқа/ }).click();
  await expect(entry).toBeVisible();
  await expect(entry).toBeFocused();
});

test('punctuation is exclusive to Grade 2; Russian controls keep the Kazakh prompts', async ({ page }) => {
  await page.goto('/practice?grade=0-1&lang=kk');
  await openModule(page, 'grade0Menu', 'speech');
  expect(await tryFindRadialEntry(page, 'data-lesson', 'g2-punctuation')).toBeNull();
  await page.goto('/practice?grade=2&lang=ru');
  await openModule(page, 'grade2Menu', 'speech');
  await (await findRadialEntry(page, 'data-lesson', 'g2-punctuation')).click();
  const exercise = page.locator('#g2Punctuation.active');
  await expect(exercise.getByRole('heading')).toHaveText('Найди знак препинания!');
  await expect(exercise.getByRole('button', { name: 'Вопросительный знак' })).toBeVisible();
  await expect(exercise.locator('.g2-punctuation-sentence')).toHaveAttribute('lang', 'kk');
});
