import { test, expect, openClass, openModule, type Locator, type Page } from './fixtures';

// Exercise real controls so navigation cannot pass solely because showScreen
// accepts the expected IDs. Scrolling is allowed on short mobile screens.
async function click(control: Locator) {
  await reachable(control);
  await control.click();
}
async function reachable(control: Locator) {
  await control.evaluate(element => element.scrollIntoView({ block: 'center', inline: 'nearest' }));
  await expect.poll(() => control.evaluate(element => {
    const box = element.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return box.width > 0 && box.height > 0 && !!hit && element.contains(hit);
  })).toBe(true);
}
async function settled(page: Page, id: string) {
  const screen = page.locator(`#${id}`);
  await expect(screen).toHaveClass(/active/);
  await expect.poll(() => screen.evaluate(element => element.getAnimations({ subtree: true })
    .some(animation => animation.playState === 'running' && animation.effect?.getTiming().iterations !== Infinity))).toBe(false);
}
async function openMenu(page: Page, locale: string, grade = 0) {
  await page.addInitScript(locale => {
    localStorage.setItem('locale', locale);
    localStorage.setItem('profileLang', locale);
  }, locale);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await settled(page, 'curriculumCatalog');
  await openClass(page, grade);
}
const catalog = (page: Page) => page.locator('#curriculumCatalog');
const moduleKeys = (page: Page) => catalog(page).locator('[data-curriculum-module]')
  .evaluateAll(nodes => nodes.map(node => node.getAttribute('data-curriculum-module')!));

const modules = {
  kk: ['Тыңдау', 'Дыбыстау', 'Сөйлеу', 'Тыныс', 'Сөйлем', 'Түсіну', 'Математика', 'Бағыттар'],
  ru: ['Слушаем', 'Произносим', 'Речь', 'Дыхание', 'Предложения', 'Понимание', 'Математика', 'Ориентация'],
};
for (const locale of ['kk', 'ru'] as const) test(`module names survive language round trips from ${locale}`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMenu(page, locale, 2);
  for (const next of ['ru', 'kk', 'ru'] as const) {
    await page.locator(`#top-lang-btn-${next}`).click();
    await expect(catalog(page).locator('[data-curriculum-module] > span:not(.menu-icon)')).toHaveText(modules[next]);
  }
});

for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) for (const locale of ['kk', 'ru'] as const) {
  test(`every module shows readable tasks ${viewport.width}x${viewport.height} ${locale}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    await openMenu(page, locale);
    for (const module of await moduleKeys(page)) {
      await reachable(catalog(page).locator(`[data-curriculum-module="${module}"]`));
      await openModule(page, module);
      const items = catalog(page).locator('#curriculum-lessons button');
      expect(await items.count()).toBeGreaterThan(0);
      for (const item of [items.first(), items.last()]) await reachable(item);
      expect(await items.evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight).map(node => node.textContent))).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}

const expected: Record<string, string[]> = {
  math: ['count', 'numbers'],
  listening: ['g0Task1', 'g0Task3', 'g0Task4', 'g0Task5', 'g0Task6', 'g0Task8', 'g0Task9', 'g0TaskEmotion', 'g0TaskTech2', 'g0TaskWild',
    'pitch', 'repeat-rhythm', 'rhythm', 'tempo', 'voicePresenceScreen'],
  breathing: ['one-breath'],
  phonetics: ['articulation', 'g0ArticulationLessons', 'g0QSoundAdventure', 'g0TaskSyllables'],
  speech: ['g0DShakJattugu', 'g0DShakTapsyrma', 'g0DauyspTask1', 'g0Task2', 'g0TaskFrog', 'syllables'],
  comprehension: ['g0AutumnStory'],
  sentence: ['g0SentenceEkpin', 'g2VerbModule', 'sentenceBuilderScreen'],
  spatial: ['grade0SpatialMatrixScreen'],
};
for (const [module, ids] of Object.entries(expected)) test(`every exercise of «${module}» opens from the menu and returns there`, async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await openMenu(page, 'ru');
  await openModule(page, module);
  const found: string[] = [];
  const activities = await catalog(page).locator('[data-activity]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-activity')!));
  for (const id of activities) {
    found.push(id);
    const entry = catalog(page).locator(`[data-activity="${id}"]`);
    await click(entry);
    await expect(catalog(page)).not.toHaveClass(/active/);
    await click(page.locator('.screen.active button:visible').filter({ hasText: /Назад|Работа со звуком|Вернуться|К вызову голоса/ }).first());
    await expect(entry).toBeVisible(); await expect(entry).toBeFocused();
  }
  expect(found.sort()).toEqual(ids); expect(errors).toEqual([]);
});
