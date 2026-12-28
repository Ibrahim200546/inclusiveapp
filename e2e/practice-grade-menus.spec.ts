import { expect, findEntry, openClass, openModule, test, type Page } from './fixtures';

type App = { showScreen(id: string): void; CorexGrades: { current: number } };
const navigate = (page: Page, id: string) => page.evaluate(id => (window as unknown as App).showScreen(id), id);
const menu = (page: Page) => page.locator('#curriculumCatalog');
const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const messages: string[] = []; errors.set(page, messages); page.on('pageerror', error => messages.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

test('one menu keeps the module and the lesson through translation', async ({ page }) => {
  await openModule(page, 'phonetics');
  const lesson = await findEntry(page, 'pair-0');
  const keys = () => menu(page).locator('[data-catalog-key]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-catalog-key')));
  const shown = await keys();
  await page.locator('#top-lang-btn-ru').click();
  await expect(menu(page).locator('h1')).toHaveText('Произносим');
  expect(await keys()).toEqual(shown);
  await lesson.click();
  await expect(page.locator('#curriculumPractice')).toHaveClass(/active/);
  await page.locator('#curriculumPractice .curriculum-toolbar button').first().click();
  expect(await keys()).toEqual(shown); await expect(lesson).toBeFocused();
});

test('returning from a task keeps the place in a long list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openModule(page, 'phonetics');
  const last = menu(page).locator('[data-lesson]').last();
  await last.scrollIntoViewIfNeeded();
  await last.click(); await expect(page.locator('#curriculumPractice')).toHaveClass(/active/);
  await page.locator('#curriculumPractice .curriculum-toolbar button').first().click();
  await expect(last).toBeInViewport(); await expect(last).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(200);
});

test('the class and its module are remembered after a reload', async ({ page }) => {
  await openClass(page, 3); await openModule(page, 'math');
  await openClass(page, 4); await openModule(page, 'sentence');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-grade="4"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-curriculum-module="sentence"]')).toHaveAttribute('aria-current', 'page');
  await openClass(page, 3);
  await expect(page.locator('[data-curriculum-module="math"]')).toHaveAttribute('aria-current', 'page');
});

test('search covers the whole class in both languages and opens the task', async ({ page }) => {
  await page.locator('#top-lang-btn-ru').click();
  const search = page.getByRole('searchbox', { name: 'Найти задание' });
  await search.fill('бақа');
  await expect(menu(page).locator('[data-catalog-key]')).toHaveCount(1);
  await search.fill('нет такого');
  await expect(menu(page).getByRole('status')).toHaveText('Найдено: 0');
  await search.fill('лягушка');
  await menu(page).locator('[data-activity="g0TaskFrog"]').click();
  await expect(page.locator('#g0TaskFrog')).toHaveClass(/active/);
  await page.locator('.frog-bar .exercise-back').click();
  await expect(menu(page).locator('[data-activity="g0TaskFrog"]')).toBeFocused();
});

test('addresses of the former menus open the one menu, and a class address selects its class', async ({ page }) => {
  for (const [id, grade] of [['grade3Menu', 3], ['grade0SoundsMenu', 3], ['levelsScreen', 3], ['grade0Menu', 0]] as const) {
    await navigate(page, id);
    await expect(menu(page)).toHaveClass(/active/);
    expect(await page.evaluate(() => (window as unknown as App).CorexGrades.current)).toBe(grade);
    await expect(page.locator(`[data-grade="${grade}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
});

test('a task shared by several classes returns to the class it was opened from', async ({ page }) => {
  await openClass(page, 2); await openModule(page, 'spatial');
  await (await findEntry(page, 'grade0SpatialMatrixScreen')).click();
  await page.locator('#grade0SpatialMatrixScreen .exercise-back').click();
  await expect(page.locator('[data-grade="2"]')).toHaveAttribute('aria-pressed', 'true');
});
