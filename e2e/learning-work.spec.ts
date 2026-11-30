import { test, expect } from './fixtures';
import { openGrade, openModule, findRadialEntry, returnToGrade } from './radial-navigation';
const pageErrors = new WeakMap<import('@playwright/test').Page, string[]>();
test.afterEach(async ({ page }) => { expect(pageErrors.get(page) || []).toEqual([]); });

async function enter(page: import('@playwright/test').Page, locale = 'kk') {
  const errors: string[] = []; pageErrors.set(page, errors); page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(lang => { localStorage.setItem('profileLang', lang); localStorage.setItem('locale', lang); localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true'); }, locale);
  await page.route('**/api/tts', route => route.abort());
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await openGrade(page, 0);
}

async function openLearningMode(page: import('@playwright/test').Page, index: number) {
  await openModule(page, 'grade0Menu', index < 2 ? 'math' : 'listening');
  await (await findRadialEntry(page, 'data-activity', `learningHubScreen:${index}`)).click();
  await expect(page.locator('#learningPracticeScreen')).toHaveClass(/active/);
}

for (const grade of [0, 1]) for (const locale of ['kk', 'ru']) test(
  `ten numbers play real bundled audio, replay the same target and reward each correct answer in grade ${grade} ${locale}`,
  async ({ page }) => {
    test.setTimeout(120_000);
    await enter(page, locale);
    if (grade === 1) await page.evaluate(() => (window as unknown as { CorexGrades: { select(g: number): void } }).CorexGrades.select(1));
    await openLearningMode(page, 0);
    const practice = page.locator('#learningPracticeScreen');
    const choices = practice.locator('.learning-number-grid button[data-number]');
    const counter = practice.locator('.learning-wrap > p').first();
    const next = practice.getByRole('button', { name: locale === 'kk' ? 'Келесі' : 'Далее', exact: true });
    const replay = practice.getByRole('button', { name: locale === 'kk' ? '🔊 Қайта тыңдау' : '🔊 Слушать ещё раз', exact: true });
    const reward = page.locator('#rewardModal');
    const audioSource = () => page.evaluate(() => {
      const clip = (window as unknown as { _activeAudios: HTMLAudioElement[] })._activeAudios?.find(
        item => item.currentSrc.includes('/find-number/') && !item.paused && !item.ended && !item.muted && item.volume > 0 && item.currentTime > 0
      );
      return clip?.currentSrc || '';
    });
    const choose = (number: number) => choices.filter({ hasText: new RegExp('^' + number + '$') });
    const heard = new Set<number>();
    for (let round = 0; round < 10; round++) {
      let source = '';
      await expect.poll(async () => { source = await audioSource(); return source; }).not.toBe('');
      const name = new URL(source).pathname.split('/').pop()!;
      expect(name).toMatch(new RegExp('^' + locale + '-(?:[1-9]|10)\\.mp3$'));
      const answer = Number(name.slice(locale.length + 1, -4));
      expect(heard.has(answer)).toBe(false);
      heard.add(answer);
      await expect(choices).toHaveCount(10);
      await expect(choices.first()).toBeEnabled({ timeout: 15_000 });
      if (round === 0) {
        const before = (await counter.textContent())!;
        await expect(reward).toBeHidden();
        await choose(answer === 1 ? 2 : 1).click();
        const wrongDialog = page.getByRole('dialog', { name: locale === 'kk' ? 'Қате' : 'Ошибка', exact: true });
        await expect(wrongDialog).toBeVisible();
        await wrongDialog.getByRole('button').click();
        await expect(counter).toHaveText(before);
        await expect(next).toBeDisabled();
        await expect(reward).toBeHidden();
        await replay.click();
        await expect.poll(audioSource).toBe(source);
        await expect(counter).toHaveText(before);
        await expect(choices.first()).toBeEnabled({ timeout: 15_000 });
        await expect(next).toBeDisabled();
        await expect(reward).toBeHidden();
      }
      await choose(answer).click();
      await expect(reward).toBeVisible();
      await reward.locator('button').click();
      await expect(next).toBeFocused();
      await next.click();
    }
    expect([...heard].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    await expect(practice.locator('.learning-summary')).toContainText(locale === 'kk' ? 'Орындалды: 10. Әрекет саны: 11.' : 'Выполнено: 10. Попыток: 11.');
    await expect(reward).toBeHidden();
    const saved = await page.evaluate(() => Object.values(
      JSON.parse(localStorage.getItem('eduCorex.learning.v1:guest') || '{}') as Record<string, { objective: string }>
    ).filter(value => value.objective === 'numbers'));
    expect(saved).toEqual([expect.objectContaining({ grade, table: grade === 0 ? 5 : 7, completed: 10, attempts: 11 })]);
  },
);

for (const locale of ['kk', 'ru']) test(`syllable reading opens from public speech and returns to its topic in ${locale}`, async ({ page }) => {
  await enter(page, locale);
  await openModule(page, 'grade0Menu', 'speech');
  const catalog = page.locator('#curriculumCatalog');
  await catalog.getByRole('button', { name: locale === 'kk' ? 'Дауыс пен интонация' : 'Голос и интонация', exact: true }).click();
  const entry = catalog.getByRole('button', { name: locale === 'kk' ? 'Буындап оқу (Дауыс)' : 'Чтение по слогам (Голос)', exact: true });
  await expect(entry).toHaveCount(1);
  await entry.click();
  await expect(page.locator('#g0TynysByTask2.active #learningSyllableContext')).toBeVisible();
  await page.locator('#g0TynysByTask2 > .task-flex-container > .task-content-wrapper > button').click();
  await expect(entry).toBeVisible();
});

for (const locale of ['kk', 'ru']) {
  test(`radial entries and all syllable contexts remain reachable in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); await enter(page, locale);
    for (const parent of ['grade0VoiceMenu', 'grade0DauyspenmMenu']) {
      await page.evaluate(id => (window as unknown as { showScreen(id: string): void }).showScreen(id), parent);
      const section = page.locator('#' + parent);
      const entry = section.getByRole('button', { name: locale === 'kk' ? 'Буындап оқу' : 'Чтение по слогам', exact: true, includeHidden: true });
      if (!await section.locator('.radial-menu-container').evaluate(node => node.classList.contains('active'))) await section.locator('.radial-center-btn').click();
      if (!await entry.isVisible()) await section.locator('.grade-menu-pages button').last().click();
      await entry.click();
      await expect(page.locator('#g0TynysByTask2')).toHaveClass(/active/);
      await expect(page.locator('#learningSyllableContext')).toBeVisible();
      await page.locator('#g0TynysByTask2 > .task-flex-container > .task-content-wrapper > button').click();
      await expect(page.locator('#' + parent)).toHaveClass(/active/);
    }
    await page.screenshot({ path: `docs/trello-verification/contexts-${locale}.png`, fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const [locale, grade, label, back] of [
  ['kk', 0, 'Ортақ бөлім: 0–1', 'Артқа'],
  ['ru', 1, 'Общий раздел: 0–1', 'Назад'],
] as const) {
  test(`numbers and acoustics keep their shared class context in ${locale}`, async ({ page }) => {
    await enter(page, locale);
    await page.evaluate(selected => (window as unknown as { CorexGrades: { select(g: number): void } }).CorexGrades.select(selected), grade);
    for (const index of [0, 1]) {
      await openLearningMode(page, index);
      const practice = page.locator('#learningPracticeScreen');
      await expect(practice.locator('.learning-wrap > p').first()).toHaveText(label + (index === 0 ? ' · 1 / 10' : ' · 1 / 3'));
      expect(await page.evaluate(() => (window as unknown as { CorexGrades: { current: number } }).CorexGrades.current)).toBe(grade);
      await practice.getByRole('button', { name: back }).click();
      await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
      await expect(page.locator(`[data-activity="learningHubScreen:${index}"]`)).toBeVisible();
      await returnToGrade(page, 'grade0Menu');
    }
  });
}

test('replaying an acoustic question retains the target and navigating away stops audio', async ({ page }) => {
  await enter(page);
  await openLearningMode(page, 1);
  await expect(page.locator('#learningPracticeScreen [data-answer]').first()).toBeEnabled();
  const counter = await page.locator('#learningPracticeScreen > div > p').first().textContent();
  await page.locator('#learningPracticeScreen').getByRole('button', { name: 'Қайта тыңдау' }).click();
  await expect(page.locator('#learningPracticeScreen > div > p').first()).toHaveText(counter!);
  await page.locator('#learningPracticeScreen').getByRole('button', { name: 'Артқа' }).click();
  await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
  await expect(page.locator('[data-activity="learningHubScreen:1"]')).toBeVisible();
});

test('interrupted acoustic playback cannot unlock answers or award credit, and replay recovers', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeAudioContext = window.AudioContext;
    let interrupt = true;
    class InterruptingAudioContext extends NativeAudioContext {
      createOscillator() {
        const oscillator = super.createOscillator();
        if (interrupt) {
          interrupt = false;
          void this.suspend();
        }
        return oscillator;
      }
    }
    Object.defineProperty(window, 'AudioContext', { value: InterruptingAudioContext, configurable: true });
  });
  await enter(page, 'kk');
  await openLearningMode(page, 1);
  const screen = page.locator('#learningPracticeScreen');
  const answers = screen.locator('[data-answer]');
  const feedback = screen.locator('.learning-feedback');
  const replay = screen.getByRole('button', { name: 'Қайта тыңдау' });
  await expect(feedback).toContainText('Дыбыс жүктелмеді');
  for (const answer of await answers.all()) await expect(answer).toBeDisabled();
  await expect(screen.getByRole('button', { name: 'Келесі', exact: true })).toBeDisabled();
  await expect(page.locator('#rewardModal')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('eduCorex.learning.v1:guest'))).toBeNull();
  await replay.click();
  await expect(answers.first()).toBeEnabled();
});

test('syllable playback and teacher confirmation are separate and work with remote TTS blocked', async ({ page }) => {
  await enter(page);
  await page.evaluate(() => (window as unknown as { showScreen(id: string): void }).showScreen('grade0VoiceMenu'));
  const voiceMenu = page.locator('#grade0VoiceMenu');
  const reading = voiceMenu.getByRole('button', { name: 'Буындап оқу', exact: true });
  if (!await voiceMenu.locator('.radial-menu-container').evaluate(el => el.classList.contains('active'))) await voiceMenu.locator('.radial-center-btn').click();
  if (!await reading.isVisible()) await voiceMenu.locator('.grade-menu-pages button').last().click();
  await reading.click();
  const confirm = page.locator('#learningSyllableContext').getByRole('button', { name: 'Педагог: қайталады' });
  await confirm.click(); await expect(page.locator('.learning-context-progress')).toContainText('Алдымен');
  await page.locator('#tynsbyPresets2').getByRole('button', { name: 'ТА', exact: true }).click();
  await page.locator('#tynsbyPyramid2 button').first().click();
  await expect(page.locator('.learning-context-progress')).toContainText('Үлгі тыңдалды', { timeout: 15000 });
  await confirm.click(); await expect(page.locator('.learning-context-progress')).toContainText('белгісі сақталды');
});

for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) {
  test(`all five learning modes remain reachable in radial modules at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport); await enter(page);
    const found: string[] = [];
    for (let index = 0; index < 5; index++) {
      await openModule(page, 'grade0Menu', index < 2 ? 'math' : 'listening');
      const entry = await findRadialEntry(page, 'data-activity', `learningHubScreen:${index}`);
      await expect(entry).toBeVisible();
      found.push(await entry.getAttribute('data-activity') || '');
      const orbit = page.locator('#curriculum-lessons .exercise-orbit');
      await expect(orbit).toHaveCount(1);
      await expect.poll(() => orbit.evaluate(element => element.getAnimations({ subtree: true })
        .some(animation => animation.playState === 'running' && animation.effect?.getTiming().iterations !== Infinity))).toBe(false);
      const items = orbit.locator('.radial-item:visible');
      expect(await items.count()).toBeGreaterThan(0);
      expect(await items.count()).toBeLessThanOrEqual(6);
      for (const item of await items.all()) {
        await item.scrollIntoViewIfNeeded();
        const centerHit = await item.evaluate(node => {
          const bounds = node.getBoundingClientRect();
          const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
          return { reachable: !!hit && node.contains(hit), label: node.textContent,
            bounds: bounds.toJSON(), obstruction: hit?.outerHTML.slice(0, 500) || null };
        });
        expect(centerHit.reachable, JSON.stringify(centerHit)).toBe(true);
        const caption = item.locator('.curriculum-orbit-caption');
        await caption.scrollIntoViewIfNeeded();
        const captionHit = await caption.evaluate(node => {
          const b = node.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
          const hits = [[b.left + 2, y], [b.right - 2, y], [x, b.top + 2], [x, b.bottom - 2]]
            .map(([left, top]) => { const hit = document.elementFromPoint(left, top);
              return { reachable: !!hit && node.contains(hit), obstruction: hit?.outerHTML.slice(0, 300) || null }; });
          return { reachable: b.left >= 0 && b.right <= innerWidth && hits.every(hit => hit.reachable),
            label: node.textContent, bounds: b.toJSON(), hits };
        });
        expect(captionHit.reachable, JSON.stringify(captionHit)).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const back = page.locator('#curriculumCatalog .curriculum-toolbar button').first();
      await back.scrollIntoViewIfNeeded(); await expect(back).toBeVisible();
      expect(await back.evaluate(node => { const b = node.getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!hit && node.contains(hit); })).toBe(true);
      await returnToGrade(page, 'grade0Menu');
    }
    expect(found).toEqual(Array.from({ length: 5 }, (_, index) => `learningHubScreen:${index}`));
    await page.screenshot({ path: `docs/trello-verification/hub-${viewport.width}.png`, fullPage: true });
  });
}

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
    const position = ['count', 'rhythm', 'tempo', 'pitch'].indexOf(mode) + 1;
    await openLearningMode(page, position);
    const answers = page.locator('#learningPracticeScreen [data-answer]'); await expect(answers.first()).toBeEnabled();
    const events = await page.evaluate(() => (window as unknown as { __learningAudioClips: { frequency: number; start: number }[][] }).__learningAudioClips.at(-1)!);
    expect(events.length).toBeGreaterThan(0);
    const target = mode === 'count' ? String(events.length) : mode === 'rhythm' ? events.length === 1 ? 'one' : 'two'
      : mode === 'tempo' ? events[1].start - events[0].start < .5 ? 'fast' : 'slow'
      : events[0].frequency === 220 ? 'low' : events[0].frequency === 440 ? 'mid' : 'high';
    const correct = page.locator(`#learningPracticeScreen [data-answer="${target}"]`);
    const other = await answers.evaluateAll((nodes, value) => nodes.find(n => n.getAttribute('data-answer') !== value)!.getAttribute('data-answer')!, target);
    const counter = page.locator('#learningPracticeScreen > div > p').first(), before = await counter.textContent();
    await page.locator(`#learningPracticeScreen [data-answer="${other}"]`).click();
    const wrongDialog = page.getByRole('dialog', { name: locale === 'kk' ? 'Қате' : 'Ошибка', exact: true });
    await expect(wrongDialog).toBeVisible();
    await wrongDialog.getByRole('button').click();
    await expect(counter).toHaveText(before!);
    await page.locator('#learningPracticeScreen .learning-orbit-listen').click();
    await expect(correct).toBeEnabled();
    const replayed = await page.evaluate(() => (window as unknown as { __learningAudioClips: { frequency: number; start: number }[][] }).__learningAudioClips.at(-1)!);
    expect(replayed.map(event => event.frequency)).toEqual(events.map(event => event.frequency));
    expect(replayed.map(event => Math.round(1000 * (event.start - replayed[0].start))))
      .toEqual(events.map(event => Math.round(1000 * (event.start - events[0].start))));
    await expect(counter).toHaveText(before!);
    if (mode === 'rhythm') {
      await expect(page.locator('.learning-rhythm-samples button')).toHaveCount(2);
      await page.locator('.learning-rhythm-samples button').first().click(); await expect(correct).toBeEnabled(); await expect(counter).toHaveText(before!);
    }
    await correct.click();
    const reward = page.locator('#rewardModal');
    await expect(reward).toBeVisible();
    await reward.locator('button').click();
    await page.locator('#learningPracticeScreen').getByRole('button', { name: locale === 'kk' ? 'Келесі' : 'Далее', exact: true }).click();
    await expect(counter).not.toHaveText(before!);
    await page.locator('#learningPracticeScreen').getByRole('button', { name: locale === 'kk' ? 'Артқа' : 'Назад' }).click();
    // The app keeps an empty shared warm-up context alive across screens.
    // Check only contexts that actually played an exercise oscillator.
    await expect.poll(() => page.evaluate(() => (window as unknown as { __learningAudioContexts: (AudioContext & { events: unknown[] })[] }).__learningAudioContexts
      .filter(ctx => ctx.events.length > 0).every(ctx => ctx.state === 'closed'))).toBe(true);
  });
}
