import { test, expect } from './fixtures';
import { findRadialEntry, openModule, tryFindRadialEntry } from './radial-navigation';

test('sentence pyramids in junior speech: all source steps, local replay and cleanup', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'kk');
    const sounds: string[] = [];
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      cancel: () => { document.body.dataset.cancelPyramid = 'yes'; },
      getVoices: () => [{ lang: 'ru-RU', localService: true }, { lang: 'kk-KZ', localService: false }, { lang: 'kk-KZ', localService: true }],
      speak: (voice: SpeechSynthesisUtterance) => {
        if (!voice.voice?.localService) throw Error('Remote voice unavailable');
        sounds.push(voice.text);
        document.body.dataset.pyramidSpeech = sounds.join('|');
      },
    } });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class {
      constructor(public text: string) {}
    } });
  });
  await page.goto('/practice?grade=0-1&lang=kk');
  await openModule(page, 'grade0Menu', 'speech');
  await (await findRadialEntry(page, 'data-lesson', 'speech-pyramids')).click();
  const screen = page.locator('#speechPyramids.active');
  const options = screen.locator('[data-chain]');
  const rows = screen.locator('.sentence-pyramid-row');
  const center = screen.locator('.radial-center-btn');
  await expect(center).toBeDisabled();
  await expect(options).toHaveText(['Бала', 'Қыз', 'Мысық', 'Анам', 'Құс', 'Ата']);
  const last = ['Бала далада жүгіріп доп тепті', 'Қыз үйде отырып кітап оқиды', 'Мысық жұмсақ диванда тәтті ұйықтайды',
    'Анам таңертең асүйде дәмді тамақ пісірді', 'Құс биік аспанда қанатын қағып ұшады', 'Ата таңертең бақшада газет оқып отырады'];
  for (let i = 0; i < last.length; i++) {
    await options.nth(i).click();
    await expect(rows).toHaveCount(1);
    for (let count = 2; count <= 5; count++) {
      await center.click();
      await expect(rows).toHaveCount(count);
    }
    await expect(rows.last()).toHaveAccessibleName(last[i]);
    await expect(rows.last().locator('mark').first()).toBeVisible();
    await expect(center).toHaveText('Қайтадан');
    await center.click();
    await expect(rows).toHaveCount(1);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await rows.first().click(); // Replay does not advance the chain.
  await expect(rows).toHaveCount(1);
  await expect(page.locator('body')).toHaveAttribute('data-pyramid-speech', /Ата\|Ата$/);
  await screen.getByRole('button', { name: 'Қайта бастау' }).click();
  await expect(center).toBeDisabled();
  await expect(rows).toHaveCount(0);
  await options.first().click();
  await page.evaluate(() => delete document.body.dataset.cancelPyramid);
  await screen.getByRole('button', { name: 'Артқа' }).click();
  await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
  await expect(page.locator('body')).toHaveAttribute('data-cancel-pyramid', 'yes');
  await expect(page.locator('[data-lesson="speech-pyramids"]')).toBeFocused();
});

test('junior speech uses Kazakh content in Russian UI and no Russian or remote substitute', async ({ page }) => {
  await page.setViewportSize({ width: 1152, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'ru');
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      cancel: () => {}, getVoices: () => [{ lang: 'ru-RU', localService: true }, { lang: 'kk-KZ', localService: false }],
      speak: () => { document.body.dataset.unexpectedSpeech = 'yes'; },
    } });
  });
  await page.goto('/practice?grade=0-1&lang=ru');
  await page.evaluate(() => (window as typeof window & { CorexGrades: { select: (grade: number) => void } }).CorexGrades.select(1));
  await openModule(page, 'grade0Menu', 'speech');
  await (await findRadialEntry(page, 'data-lesson', 'speech-pyramids')).click();
  const screen = page.locator('#speechPyramids.active');
  await expect(screen.getByRole('heading')).toHaveText('Составляем предложения');
  await screen.getByRole('button', { name: 'Қыз', exact: true }).first().click();
  await expect(screen.getByRole('status')).toContainText('нет локального казахского голоса');
  await expect(page.locator('body')).not.toHaveAttribute('data-unexpected-speech', 'yes');
  await screen.getByRole('button', { name: 'Далее' }).click();
  await expect(screen.getByRole('button', { name: 'Қыз оқиды' })).toHaveAttribute('lang', 'kk');
});

for (const grade of [2, 3, 4]) {
  test(`sentence pyramids remain absent from grade ${grade} speech`, async ({ page }) => {
    await page.goto(`/practice?grade=${grade}&lang=kk`);
    await openModule(page, `grade${grade}Menu`, 'speech');
    expect(await tryFindRadialEntry(page, 'data-lesson', 'speech-pyramids')).toBeNull();
  });
}
