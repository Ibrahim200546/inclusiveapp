import { test, expect, type Page } from './fixtures';
import { readFileSync } from 'node:fs';
const choiceScreenIds = [...Object.keys(JSON.parse(readFileSync('src/features/practice/choiceExercises/catalog.json', 'utf8'))), 'g0Task1', 'g2Task5', 'g3Task2', 'g4Task2'];
async function open(page: Page, locale = 'ru') {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(lang => {
    localStorage.setItem('profileLang', lang);
  }, locale);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  return errors;
}
const navigate = (page: Page, screen: string) => page.evaluate(id => (window as unknown as { showScreen(id: string): void }).showScreen(id), screen);
test('every remaining exercise renders React controls without inline handlers', async ({ page }) => {
  const errors = await open(page);
  for (const id of choiceScreenIds) {
    await navigate(page, id);
    await expect(page.locator(`#${id} [data-react-owned]`)).toBeVisible();
    await expect(page.locator(`#${id} [data-speech-play]`)).toHaveCount(1);
    expect(await page.locator(`#${id} [data-speech-answer]`).count()).toBeGreaterThanOrEqual(2);
  }
  await expect(page.locator('[onclick], [onchange], [oninput]')).toHaveCount(0);
  expect(await page.locator('script[src]').evaluateAll(scripts => scripts.map(script => script.getAttribute('src')).filter(src => /(?:script|grade234-functions|ai-tools|i18n-profile|extra-learning-ui)\.js/.test(src || '')))).toEqual([]);
  expect(errors).toEqual([]);
});
test('math opens answers with real playback and rewards one answer', async ({ page }) => {
  const errors = await open(page); await navigate(page, 'g2Task4');
  await expect(page.locator('#g2Task4 [data-speech-answer]').first()).toBeDisabled();
  await page.locator('#g2Task4 [data-speech-play]').click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { _activeAudios: HTMLAudioElement[] })._activeAudios.find(audio => audio.src.includes('/math/'))?.src || '')).not.toBe('');
  const src = await page.evaluate(() => (window as unknown as { _activeAudios: HTMLAudioElement[] })._activeAudios.find(audio => audio.src.includes('/math/'))!.src);
  const answer = src.match(/math\/(\w+)\.mp3/)![1];
  await expect(page.locator('#g2Task4 [data-speech-answer]').first()).toBeEnabled({ timeout: 15000 });
  await page.locator(`#g2Task4 [data-speech-answer="${answer}"]`).click();
  await expect(page.locator('#g2Task4 h2')).toHaveText(/^(Жарайсың|Молодец)/); await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.locator('#g2Task4 [data-speech-next]').click();
  // «Next» opens the next question.
  await expect(page.locator('#g2Task4 [data-speech-answer]').first()).toBeDisabled();
  await expect(page.locator('#g2Task4 [data-speech-play]')).toBeEnabled(); expect(errors).toEqual([]);
});
test('synthesized choices stop with global audio and recover without unlocking an unheard answer', async ({ page }) => {
  const errors = await open(page); await navigate(page, 'g2Task5');
  await page.locator('#g2Task5 [data-speech-play]').click();
  await page.evaluate(() => (window as unknown as { stopAllAppAudio(): void }).stopAllAppAudio());
  await expect(page.locator('#g2Task5 [data-speech-answer]').first()).toBeDisabled();
  await expect(page.locator('#g2Task5 [data-speech-play]')).toBeEnabled();
  await page.locator('#g2Task5 [data-speech-play]').click();
  await expect(page.locator('#g2Task5 [data-speech-answer]').first()).toBeEnabled();
  await navigate(page, 'grade2Menu');
  expect(errors).toEqual([]);
});
test('the assistant widgets and their tabs are gone', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('.ai-floating-btn, #aiChatWindow, #aiSpeechWindow, #aiContactWindow, .mobile-bottom-nav')).toHaveCount(0);
  expect(errors).toEqual([]);
});
for (const width of [320, 844, 1440]) test(`new React exercises fit ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: width === 844 ? 390 : 900 }); const errors = await open(page);
  for (const id of ['g0Task1', 'g0TaskSyllables', 'g2Task5', 'g4Task2', 'g4Task3']) {
    await navigate(page, id); await expect(page.locator(`#${id}`)).toHaveClass(/active/);
    expect(await page.locator(`#${id}`).evaluate(element => element.scrollWidth <= innerWidth)).toBe(true);
  }
  await navigate(page, 'g2Task4'); await page.screenshot({ path: test.info().outputPath(`choice-${width}.png`), fullPage: true });
  expect(errors).toEqual([]);
});
