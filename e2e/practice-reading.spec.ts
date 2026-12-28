import { expect, test, type Page } from './fixtures';

type App = { showScreen(id: string): void; setLangProfile(lang: string): void; _activeAudios: HTMLAudioElement[] };
const navigate = (page: Page, id: string) => page.evaluate(id => (window as unknown as App).showScreen(id), id);
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = []; errors.set(page, messages); page.on('pageerror', error => messages.push(error.message));
  await page.addInitScript(() => { localStorage.setItem('profileLang', 'kk'); });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

for (const locale of ['kk', 'ru']) test(`all reading screens are React-owned and retain their content and routes in ${locale}`, async ({ page }) => {
  await page.evaluate(locale => (window as unknown as App).setLangProfile(locale), locale);
  await expect(page.locator('[data-reading-mode][data-react-owned]')).toHaveCount(4);
  const cases = [
    ['g0TynysByTask', '', locale === 'kk' ? 'Ана бала' : 'Мама мыла', '.tynsby-syllable', 4, 'grade0VoiceMenu'],
    ['g0TynysByTask2', '2', 'ТА', '.tynsby-pyramid-syl2', 8, 'grade0TynysByMenu'],
    ['g0TynysByTask3', '3', locale === 'kk' ? 'Балалар' : 'Машина', '.tynsby-word-row3', 3, 'grade0TynysByMenu'],
    ['g0TynysByTask4', '4', locale === 'kk' ? 'Бала кітап оқыды' : 'Мама читала книгу', '.tynsby-sentence-row4', 3, 'grade0TynysByMenu'],
  ] as const;
  for (const [id, suffix, input, selector, count, back] of cases) {
    await navigate(page, back);
    await navigate(page, id);
    const section = page.locator('#' + id);
    await section.locator(`#tynsbyInput${suffix}`).fill(input);
    await section.locator(`#tynsbyInput${suffix}`).press('Enter');
    await expect(section.locator(selector)).toHaveCount(count);
    await expect(section.locator('[onclick], [oninput], [onkeydown]')).toHaveCount(0);
    await section.locator('.exercise-tools summary').click();
    await expect(section.locator('.alippe-grid button')).toHaveCount(locale === 'kk' ? 42 : 33);
    await section.locator('.exercise-tools summary').click();
    if (suffix === '3') await page.screenshot({ path: `test-results/reading-words-${locale}-desktop.png`, animations: 'disabled' });
    await section.locator('.exercise-back').click(); await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
    await expect(section.locator('.exercise')).toHaveCount(0);
  }
  expect(await page.evaluate(() => ['tynsbyGenerate2', 'tynsbyGenerate3', 'tynsbyGenerate4', 'initAlippe', 'initAlippeLocal', 'CorexSyllableContext']
    .filter(key => key in window))).toEqual([]);
});

test('bundled syllables play to completion and changing class invalidates the teacher mark', async ({ page }) => {
  await navigate(page, 'grade0VoiceMenu'); await navigate(page, 'g0TynysByTask2');
  const section = page.locator('#g0TynysByTask2');
  await section.locator('#tynsbyPresets2 button').first().click();
  await section.locator('#tynsbyPyramid2 button').first().click();
  await expect(section.locator('.learning-context-progress')).toContainText('Үлгі тыңдалды', { timeout: 15000 });
  const confirm = section.getByRole('button', { name: 'Педагог: қайталады' }); await confirm.click();
  await expect(confirm).toBeDisabled(); await expect(section.locator('.learning-context-progress')).toContainText('белгісі сақталды');
  await page.evaluate(() => (window as unknown as { CorexGrades: { selectJunior(grade: number): void } }).CorexGrades.selectJunior(1)); await expect(confirm).toBeEnabled(); await confirm.click();
  await expect(section.locator('.learning-context-progress')).toContainText('Алдымен');
  await section.locator('#tynsbyListenBtn2').click();
  await navigate(page, 'grade0VoiceMenu');
  await expect.poll(() => page.evaluate(() => (window as unknown as App)._activeAudios.filter(audio => !audio.paused && /syllable-reading/.test(audio.src)).length)).toBe(0);
});

test('sentence pyramid grows from a typed sentence and accepts a single word', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) requests.push(request.url()); });
  await navigate(page, 'g0TynysByTask4');
  await page.locator('#tynsbyPresets4 button').first().click();
  await expect(page.locator('.tynsby-sentence-row4')).toHaveCount(2); await expect(page.locator('#tynsbyBtn4')).toBeEnabled();
  await page.locator('#tynsbyInput4').fill('Бала'); await page.locator('#tynsbyInput4').press('Enter');
  await expect(page.locator('#tynsbyStatus4')).toBeEmpty(); await expect(page.locator('.tynsby-sentence-row4')).toHaveCount(1);
  await page.locator('#tynsbyInput4').fill('Қыз кітап оқыды'); await page.locator('#tynsbyInput4').press('Enter');
  await expect(page.locator('.tynsby-sentence-row4').last()).toHaveText('Қызкітапоқыды');
  expect(requests).toEqual([]);
});

test('alphabet popup preserves words, keyboard focus and language without duplicate legacy renderers', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.locator('[data-menu-alphabet]').click();
  const first = page.locator('#curriculumCatalog .alippe-item').first(); await first.focus(); await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'А', exact: true }); await expect(dialog).toBeVisible();
  await expect(dialog.locator('.alippe-popup-word')).toHaveText(['Алма', 'Ата', 'Ана']);
  await expect(dialog.locator('img')).toHaveAttribute('src', 'assets/mouth/mouth4.png');
  // The card moves on to the next letter without closing.
  const card = page.locator('#alippeWordDisplay');
  await card.locator('[data-letter-move="next"]').click(); await expect(card.locator('#alippeWordLetter')).toHaveText('Ә');
  await card.locator('[data-letter-move="back"]').click(); await expect(card.locator('#alippeWordLetter')).toHaveText('А');
  await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0); await expect(first).toBeFocused();
  await page.locator('#top-lang-btn-ru').click();
  await expect(page.locator('#curriculumCatalog .alippe-item')).toHaveCount(33);
  await page.locator('#curriculumCatalog .alippe-item').first().click();
  await expect(dialog.locator('.alippe-popup-word').first()).toContainText('Арбуз');
  await navigate(page, 'g0TynysByOneBreath'); await expect(page.locator('#alippeWordDisplay')).toHaveCount(0);
  await expect(page.locator('#curriculumCatalog .alippe-panel')).toHaveCount(0);
});

test('a long sentence scrolls inside its card and keeps the task on the screen', async ({ page }) => {
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => new Promise(() => {}); });
  await page.reload();
  for (const [width, height] of [[390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height }); await navigate(page, 'g0TynysByTask4');
    await page.locator('#tynsbyInput4').fill('Мен бүгін ана мен әке және іні бар үйде ән айтып би биледім'); await page.locator('#tynsbyInput4').press('Enter');
    await expect(page.locator('.tynsby-sentence-row4')).toHaveCount(13);
    expect(await page.locator('.screen.active .exercise-main').evaluate(main => main.scrollHeight <= main.clientHeight + 1)).toBe(true);
    await page.locator('.tynsby-sentence-row4').last().scrollIntoViewIfNeeded();
    await expect(page.locator('.tynsby-sentence-row4').last()).toBeInViewport();
    await navigate(page, 'curriculumCatalog');
  }
});

for (const locale of ['kk', 'ru']) test(`reading and alphabet fit a narrow phone in ${locale}`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(locale => (window as unknown as App).setLangProfile(locale), locale);
  for (const suffix of ['', '2', '3', '4']) {
    await navigate(page, `g0TynysByTask${suffix}`);
    const presets = page.locator(`#tynsbyPresets${suffix} button`);
    await (suffix === '4' ? presets.nth(1) : presets.first()).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const input = await page.locator(`#tynsbyInput${suffix}`).boundingBox();
    expect(input && input.x >= 0 && input.x + input.width <= 320).toBeTruthy();
    if (suffix === '2') await page.screenshot({ path: `test-results/reading-syllables-${locale}-320.png`, animations: 'disabled' });
  }
  await navigate(page, 'g0TynysByTask2');
  await page.locator('.screen.active .exercise-tools summary').click();
  await page.locator('.screen.active .alippe-item').first().click();
  const card = page.locator('#alippeWordDisplay');
  await card.locator('[data-letter-move="next"]').click();
  await expect(card.locator('#alippeWordLetter')).toHaveText(locale === 'kk' ? 'Ә' : 'Б');
  for (const button of await card.getByRole('button').all()) {
    const box = await button.boundingBox();
    expect(box && box.x >= 0 && box.x + box.width <= 320 && box.y >= 0 && box.y + box.height <= 568).toBeTruthy();
  }
  await page.screenshot({ path: `test-results/reading-alphabet-${locale}-320.png`, animations: 'disabled' });
  await page.keyboard.press('Escape'); await expect(card).toHaveCount(0);
  await page.locator('.screen.active .exercise-tools summary').click();
  await page.locator('.screen.active .exercise-back').click(); await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
});
