import { expect, test, type Page } from './fixtures';

const documentScrollRange = (page: Page) => page.evaluate(() => {
  const root = document.scrollingElement!;
  return root.scrollHeight - root.clientHeight;
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 1021, height: 540 }, { width: 390, height: 844 }]) {
  test(`home fits when the menu has room at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const home = page.locator('.landing-home-root');
    await expect(home.locator('.landing-nav-card')).toHaveCount(7);
    expect(await home.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
    expect(await documentScrollRange(page)).toBeLessThanOrEqual(1);
    for (const card of await home.locator('.landing-nav-card').all()) await expect(card).toBeInViewport({ ratio: 0.98 });
  });
}

test('desktop practice opens without scrolling below the class menu', async ({ page }) => {
  await page.setViewportSize({ width: 1021, height: 697 });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const menu = page.locator('#levelsScreen #mainRadialMenu');
  await menu.locator('.radial-center-btn').click();
  await expect(menu).toHaveClass(/active/);
  expect(await documentScrollRange(page)).toBeLessThanOrEqual(1);
  await expect(menu.locator('.radial-item').last()).toBeInViewport({ ratio: 0.98 });
  await menu.locator('.radial-item').first().click();
  await expect(page.locator('#grade0Menu')).toHaveClass(/active/);
});

test('mobile exercise scrolls in the document, not inside a fixed-height lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => (window as unknown as { showScreen(id: string): void }).showScreen('sentenceBuilderScreen'));
  const screen = page.locator('#sentenceBuilderScreen');
  await expect(screen).toHaveClass(/active/);
  await expect(screen).toHaveCSS('overflow-y', 'visible');
  const back = screen.locator('.btn-secondary').last();
  expect(await documentScrollRange(page)).toBeGreaterThan(0);
  await back.scrollIntoViewIfNeeded();
  await expect(back).toBeInViewport({ ratio: 0.98 });
  const hittable = await back.evaluate(el => {
    const bounds = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
  });
  expect(hittable).toBe(true);
});

test('small home and long content retain necessary scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const home = page.locator('.landing-home-root');
  const last = home.locator('.landing-nav-card').last();
  await expect(last).toBeVisible();
  expect(await home.evaluate(el => el.scrollHeight - el.clientHeight)).toBeGreaterThan(0);
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 0.98 });
  await page.goto('/materials');
  await expect(page.locator('main h1')).toBeVisible();
  expect(await documentScrollRange(page)).toBeGreaterThan(0);
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(page.locator('footer')).toBeInViewport();
});

test('alphabet panel can still scroll to its final letter on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 410 });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => (window as unknown as { showScreen(id: string): void }).showScreen('grade0Menu'));
  const panel = page.locator('#grade0Menu .alippe-panel');
  const grid = panel.locator('.alippe-grid');
  if ((await panel.getAttribute('class'))?.includes('alippe-collapsed')) {
    await panel.locator('.alippe-collapse-toggle').click();
  }
  const last = grid.locator('.alippe-item').last();
  await expect(last).toBeVisible();
  await expect(grid).toHaveCSS('overflow-y', 'auto');
  expect(await grid.evaluate(el => el.scrollHeight - el.clientHeight)).toBeGreaterThan(0);
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 0.98 });
  expect(await grid.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
});
