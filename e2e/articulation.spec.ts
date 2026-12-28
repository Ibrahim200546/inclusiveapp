import { acceptPraise, expect, openEntry, test, type Locator, type Page } from './fixtures';

// Each scenario visits the nested voice menus and checks real play/pause and
// hit targets for three animations. The complete flow exceeds 45 s on Windows.
test.setTimeout(120_000);

const sizes = [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1440, height: 900 }];

async function accessibleClick(control: Locator) {
  await control.evaluate(element => element.scrollIntoView({ block: 'center', inline: 'nearest' }));
  await control.page().waitForTimeout(500);
  await expect.poll(() => control.evaluate(element => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  })).toBe(true);
  await control.click();
}

async function settleMenu(page: Page, id: string) {
  await expect(page.locator(`#${id}`)).toHaveClass(/active/);
  await expect.poll(() => page.locator(`#${id}`).evaluate(element => element.getAnimations({ subtree: true })
    .some(animation => animation.playState === 'running' && animation.effect?.getTiming().iterations !== Infinity))).toBe(false);
}

async function enterMenu(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await settleMenu(page, 'curriculumCatalog');
  await accessibleClick(page.locator('[data-grade="0"]'));
}

/** Some exercises explain a mistake in a dialog, others only in the status line. */
async function dismissError(page: Page) {
  const button = page.locator('#errorModal[open] button');
  if (await button.count()) await button.click();
}

async function readState(page: Page) {
  return page.evaluate(() => {
    const animation = document.querySelector<HTMLInputElement>('#artModuleProgress');
    const gameState = (prefix: string) => {
      const root = document.querySelector<HTMLElement>('.' + prefix + '-root');
      if (!root) return undefined;
      const count = root.querySelector('.' + prefix + '-counter')?.textContent?.match(/(\d+) \/ 3/);
      const round = count ? Number(count[1]) - 1 : 2;
      return { round, solved: root.dataset.solved === 'true', completed: root.dataset.completed === 'true',
        listening: root.querySelector<HTMLButtonElement>('.exercise-source')?.disabled ?? false,
        correctChoice: ['autumn', 'cold', 'leaves'][round] };
    };
    return { animation: animation ? { progress: Number(animation.value) / 100,
      playing: document.querySelector('#artModulePlay')?.getAttribute('aria-pressed') === 'true',
      speed: Number(document.querySelector<HTMLSelectElement>('#artModuleSpeed')?.value) } : undefined,
      game: gameState('qsa'), autumn: gameState('asg') };
  });
}

for (const viewport of sizes) for (const locale of ['kk', 'ru']) for (const theme of ['light', 'dark']) {
  test(`articulation ${viewport.width}x${viewport.height} ${locale} ${theme}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(({ locale, theme }) => {
      localStorage.setItem('locale', locale);
      localStorage.setItem('profileLang', locale);
      localStorage.setItem('theme', theme);
     
    }, { locale, theme });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await enterMenu(page);
    await openEntry(page, 'g0ArticulationLessons', 'phonetics');
    const screen = page.locator('#g0ArticulationLessons');
    await expect(screen).toHaveClass(/active/);
    const names = locale === 'kk' ? ['Тіс тазалау', 'Доп', 'Төбешік'] : ['Чистим зубы', 'Мяч', 'Горка'];
    for (let index = 0; index < names.length; index++) {
      await expect(screen.locator('#artModuleTitle')).toHaveText(names[index]);
      await expect(screen.locator('#artModuleStage svg')).toHaveCount(1);
      const play = screen.locator('#artModulePlay');
      await accessibleClick(play);
      await expect.poll(async () => (await readState(page)).animation?.progress || 0).toBeGreaterThan(0.025);
      await accessibleClick(play);
      await expect(play).toHaveAttribute('aria-pressed', 'false');
      const paused = (await readState(page)).animation!.progress;
      await page.waitForTimeout(150);
      expect((await readState(page)).animation!.progress).toBe(paused);
      await screen.locator('#artModuleSpeed').selectOption('0.5');
      expect((await readState(page)).animation!.speed).toBe(0.5);
      const timeline = screen.locator('#artModuleProgress');
      await timeline.evaluate(element => element.scrollIntoView({ block: 'center' }));
      await timeline.focus();
      await page.keyboard.press('End');
      await expect(timeline).toHaveValue('100');
      expect((await readState(page)).animation!.progress).toBe(1);
      await accessibleClick(screen.locator('#artModuleRestart'));
      expect((await readState(page)).animation!.progress).toBeLessThan(0.05);
      await expect(play).toHaveAttribute('aria-pressed', 'true');
      if (index < 2) await accessibleClick(screen.locator('.learning-stages button').nth(index + 1));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await accessibleClick(screen.locator('.exercise-back'));
    await settleMenu(page, 'curriculumCatalog');
    expect((await readState(page)).animation).toBeUndefined();
    await expect(screen.locator('#artModuleStage svg')).toHaveCount(0);
    await accessibleClick(page.locator('[data-activity="g0ArticulationLessons"]'));
    await expect(screen.locator('#artModulePlay')).toHaveAttribute('aria-pressed', 'false');
    expect(errors).toEqual([]);
  });
}

test('missing Қ adventure rejects a wrong answer and praises each of three rounds once', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterMenu(page);
  await page.evaluate(() => {
    const app = window as unknown as { appTts: { speakText: () => Promise<void>; stop: () => void }; playSuccess: () => void; __artRewards: number };
    app.appTts = { speakText: async () => {}, stop: () => {} };
    app.__artRewards = 0;
    const praise = app.playSuccess;
    app.playSuccess = () => { app.__artRewards++; praise(); };
  });
  await openEntry(page, 'g0QSoundAdventure', 'phonetics');
  const game = page.locator('#artQGame');
  for (let round = 0; round < 3; round++) {
    expect((await readState(page)).game!.round).toBe(round);
    await accessibleClick(game.locator('[data-letter="К"]'));
    await dismissError(page);
    expect((await readState(page)).game!.solved).toBe(false);
    await expect(game.locator('.exercise-foot .exercise-next:not(.exercise-retry)')).toHaveCount(0);
    await accessibleClick(game.locator('[data-letter="Қ"]'));
    expect((await readState(page)).game!.solved).toBe(true);
    await acceptPraise(page);
  }
  expect((await readState(page)).game!.completed).toBe(true);
  expect(await page.evaluate(() => (window as unknown as { __artRewards: number }).__artRewards)).toBe(3);
  await accessibleClick(page.locator('#g0QSoundAdventure .exercise-back'));
  expect((await readState(page)).game).toBeUndefined();
  await expect(game.locator('.qsa-root')).toHaveCount(0);
});

for (const [viewport, locale] of [[sizes[0], 'kk'], [sizes[2], 'ru']] as const) {
  test(`autumn story ${viewport.width}x${viewport.height} ${locale}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(locale => {
     
      localStorage.setItem('profileLang', locale);
      localStorage.setItem('locale', locale);
    }, locale);
    await enterMenu(page);
    await page.evaluate(() => {
      const app = window as unknown as {
        appTts: { speakText: (text: string) => Promise<boolean>; stop: () => void };
        playSuccess: () => void; __artRewards: number; __artSpeech: string[];
      };
      app.__artSpeech = [];
      app.appTts = { speakText: async text => { app.__artSpeech.push(text); return true; }, stop: () => {} };
      app.__artRewards = 0;
      const praise = app.playSuccess;
      app.playSuccess = () => { app.__artRewards++; praise(); };
    });
    await openEntry(page, 'g0AutumnStory', 'comprehension');
    const game = page.locator('#artAutumnGame');
    for (let round = 0; round < 3; round++) {
      const state = (await readState(page)).autumn!;
      expect(state.round).toBe(round);
      await accessibleClick(game.locator('.exercise-source'));
      await expect.poll(async () => (await readState(page)).autumn!.listening).toBe(false);
      await accessibleClick(game.locator(`[data-choice]:not([data-choice="${state.correctChoice}"])`).first());
      await dismissError(page);
      expect((await readState(page)).autumn!.solved).toBe(false);
      await expect(game.locator('.exercise-foot .exercise-next:not(.exercise-retry)')).toHaveCount(0);
      await accessibleClick(game.locator(`[data-choice="${state.correctChoice}"]`));
      expect((await readState(page)).autumn!.solved).toBe(true);
      await acceptPraise(page);
    }
    expect((await readState(page)).autumn!.completed).toBe(true);
    expect(await page.evaluate(() => (window as unknown as { __artRewards: number }).__artRewards)).toBe(3);
    expect(await page.evaluate(() => (window as unknown as { __artSpeech: string[] }).__artSpeech)).toHaveLength(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await accessibleClick(page.locator('#g0AutumnStory .exercise-back'));
    expect((await readState(page)).autumn).toBeUndefined();
    await expect(game.locator('.asg-root')).toHaveCount(0);
  });
}

test('pending autumn narration cannot affect a later screen or new game', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterMenu(page);
  await page.evaluate(() => {
    const app = window as unknown as {
      appTts: { speakText: () => Promise<boolean>; stop: () => void };
      __artResolve?: (value: boolean) => void;
    };
    app.appTts = { speakText: () => new Promise(resolve => { app.__artResolve = resolve; }), stop: () => {} };
  });
  const entry = page.locator('[data-activity="g0AutumnStory"]');
  await openEntry(page, 'g0AutumnStory', 'comprehension');
  const game = page.locator('#artAutumnGame');
  await accessibleClick(game.locator('.exercise-source'));
  await expect(game.locator('.exercise-source')).toBeDisabled();
  await accessibleClick(page.locator('#top-lang-btn-ru'));
  expect((await readState(page)).autumn!.round).toBe(0);
  await expect(game.locator('.asg-sentence')).toHaveText('Наступила осень.');
  await accessibleClick(page.locator('#g0AutumnStory .exercise-back'));
  expect((await readState(page)).autumn).toBeUndefined();
  await accessibleClick(entry);
  await expect(game.locator('.exercise-source')).toBeEnabled();
  await page.evaluate(() => (window as unknown as { __artResolve: (value: boolean) => void }).__artResolve(false));
  await page.waitForTimeout(200);
  await expect(game.locator('.asg-status')).toHaveText('');
  expect((await readState(page)).autumn!.round).toBe(0);
  expect((await readState(page)).autumn!.solved).toBe(false);
});
