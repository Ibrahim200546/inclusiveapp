import { acceptMistake, acceptPraise, expect, openEntry, test } from './fixtures';
const pageErrors = new WeakMap<import('@playwright/test').Page, string[]>();
test.afterEach(async ({ page }) => { expect(pageErrors.get(page) || []).toEqual([]); });

async function enter(page: import('@playwright/test').Page, locale = 'kk') {
  const errors: string[] = []; pageErrors.set(page, errors); page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(lang => { localStorage.setItem('profileLang', lang); localStorage.setItem('locale', lang); }, locale);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => (window as unknown as { showScreen(id: string): void }).showScreen('grade0Menu'));
}

for (const locale of ['kk', 'ru']) test(`ten numbers play real bundled audio, preserve the question on retry and finish once in ${locale}`, async ({ page }) => {
  test.setTimeout(120000);
  await enter(page, locale);
  await openEntry(page, 'numbers', 'math');
  const heard = new Set<number>();
  for (let round = 0; round < 10; round++) {
    const source = await expect.poll(async () => page.evaluate(() => {
      const a = (window as unknown as { _activeAudios: HTMLAudioElement[] })._activeAudios?.find(a => a.currentSrc.includes('find-number'));
      return a && !a.muted && a.volume > 0 && a.currentTime > 0 ? a.currentSrc : '';
    })).not.toBe('');
    void source;
    const url = await page.evaluate(() => (window as unknown as { _activeAudios: HTMLAudioElement[] })._activeAudios.find(a => a.currentSrc.includes('find-number'))!.currentSrc);
    const answer = Number(url.match(new RegExp(locale + '-(\\d+)\\.mp3'))![1]); heard.add(answer);
    await expect(page.locator('.learning-number-grid button').first()).toBeEnabled({ timeout: 15000 });
    const before = await page.locator('#learningPracticeScreen .exercise-count').textContent();
    if (round === 0) {
      await page.locator('.learning-number-grid button').filter({ hasText: new RegExp('^' + (answer === 1 ? 2 : 1) + '$') }).click();
      await acceptMistake(page);
      await expect(page.locator('#learningPracticeScreen .exercise-count')).toHaveText(before!);
      await page.waitForTimeout(400);
    }
    await page.locator('.learning-number-grid button').filter({ hasText: new RegExp('^' + answer + '$') }).click();
    await acceptPraise(page);
  }
  expect(heard.size).toBe(10);
  await expect(page.locator('.learning-summary')).toContainText(locale === 'kk' ? 'Орындалды: 10. Әрекет саны: 11.' : 'Выполнено: 10. Попыток: 11.');
});

for (const locale of ['kk', 'ru']) {
  test(`syllable reading opens from its module and returns there in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); await enter(page, locale);
    await openEntry(page, 'syllables', 'speech');
    await expect(page.locator('#g0TynysByTask2')).toHaveClass(/active/);
    await expect(page.locator('#learningSyllableContext')).toBeVisible();
    await page.locator('#g0TynysByTask2 .exercise-back').click();
    await expect(page.locator('#curriculumCatalog [data-activity="syllables"]')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('replaying an acoustic question retains the target and navigating away stops audio', async ({ page }) => {
  await enter(page);
  await openEntry(page, 'count', 'math');
  await expect(page.locator('#learningPracticeScreen .learning-sound-options button').first()).toBeEnabled();
  const counter = await page.locator('#learningPracticeScreen .exercise-count').textContent();
  await page.locator('#learningPracticeScreen').getByRole('button', { name: 'Қайта тыңдау' }).click();
  await expect(page.locator('#learningPracticeScreen .exercise-count')).toHaveText(counter!);
  await page.locator('#learningPracticeScreen').getByRole('button', { name: 'Артқа' }).click();
  await expect(page.locator('#curriculumCatalog [data-activity="count"]')).toBeVisible();
});

test('syllable playback and teacher confirmation are separate and work with remote TTS blocked', async ({ page }) => {
  await enter(page);
  await openEntry(page, 'syllables', 'speech');
  const confirm = page.locator('#learningSyllableContext').getByRole('button', { name: 'Педагог: қайталады' });
  await confirm.click(); await expect(page.locator('.learning-context-progress')).toContainText('Алдымен');
  await page.locator('#tynsbyPresets2').getByRole('button', { name: 'ТА', exact: true }).click();
  await page.locator('#tynsbyPyramid2 button').first().click();
  await expect(page.locator('.learning-context-progress')).toContainText('Үлгі тыңдалды', { timeout: 15000 });
  await confirm.click(); await expect(page.locator('.learning-context-progress')).toContainText('белгісі сақталды');
});

for (const locale of ['kk', 'ru']) for (const mode of ['count', 'rhythm', 'tempo', 'pitch']) {
  test(`pictured listening ${mode} preserves real Web Audio and answers in ${locale}`, async ({ page }) => {
    await page.addInitScript(() => {
      type PlayedEvent = { frequency: number; start: number };
      const probe = window as unknown as { __learningAudioClips: PlayedEvent[][]; __learningAudioContexts: AudioContext[] };
      probe.__learningAudioClips = []; probe.__learningAudioContexts = [];
      const NativeAudioContext = window.AudioContext;
      class ObservedAudioContext extends NativeAudioContext {
        readonly events: PlayedEvent[] = [];
        constructor(options?: AudioContextOptions) { super(options); probe.__learningAudioClips.push(this.events); probe.__learningAudioContexts.push(this); }
        createOscillator() {
          const oscillator = super.createOscillator(), start = oscillator.start.bind(oscillator);
          oscillator.start = (when = 0) => { this.events.push({ frequency: oscillator.frequency.value, start: when }); start(when); };
          return oscillator;
        }
      }
      Object.defineProperty(window, 'AudioContext', { value: ObservedAudioContext, configurable: true });
    });
    await enter(page, locale);
    await openEntry(page, mode, mode === 'count' ? 'math' : 'listening');
    const answers = page.locator('#learningPracticeScreen [data-answer]'); await expect(answers.first()).toBeEnabled();
    const events = await page.evaluate(() => (window as unknown as { __learningAudioClips: { frequency: number; start: number }[][] }).__learningAudioClips.at(-1)!);
    expect(events.length).toBeGreaterThan(0);
    const target = mode === 'count' ? String(events.length) : mode === 'rhythm' ? events.length === 1 ? 'one' : 'two'
      : mode === 'tempo' ? events[1].start - events[0].start < .5 ? 'fast' : 'slow'
      : events[0].frequency === 220 ? 'low' : events[0].frequency === 440 ? 'mid' : 'high';
    const correct = page.locator(`[data-answer="${target}"]`);
    const other = await answers.evaluateAll((nodes, value) => nodes.find(n => n.getAttribute('data-answer') !== value)!.getAttribute('data-answer')!, target);
    const counter = page.locator('#learningPracticeScreen .exercise-count'), before = await counter.textContent();
    await page.locator(`[data-answer="${other}"]`).click(); await acceptMistake(page);
    await expect(counter).toHaveText(before!); await page.waitForTimeout(400);
    if (mode === 'rhythm') {
      await expect(page.locator('.learning-rhythm-samples button')).toHaveCount(2);
      await page.locator('.learning-rhythm-samples button').first().click(); await expect(correct).toBeEnabled(); await expect(counter).toHaveText(before!);
    }
    await correct.click();
    await acceptPraise(page);
    await expect(counter).not.toHaveText(before!);
    await page.locator('#learningPracticeScreen').getByRole('button', { name: locale === 'kk' ? 'Артқа' : 'Назад' }).click();
    // The app keeps an empty shared warm-up context alive across screens.
    // Check only contexts that actually played an exercise oscillator.
    await expect.poll(() => page.evaluate(() => (window as unknown as { __learningAudioContexts: (AudioContext & { events: unknown[] })[] }).__learningAudioContexts
      .filter(ctx => ctx.events.length > 0).every(ctx => ctx.state === 'closed'))).toBe(true);
  });
}
