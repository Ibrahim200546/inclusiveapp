import { expect, test, type Page } from './fixtures';

type Practice = {
  showScreen(id: string): void;
  showReward(next?: () => void): void;
  openEmbeddedTask(id: string, path: string): void;
};

const show = async (page: Page, screen: string) => {
  await page.evaluate(id => (window as unknown as Practice).showScreen(id), screen);
};

test('practice icons are local SVGs and preserve their original accessible labels', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('profileLang', 'kk'));
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const home = page.locator('.mobile-bottom-nav [data-mobile-nav=home]');
  await expect(home).toHaveAccessibleName('Басты');
  const graphic = home.locator('corex-emoji use');
  await expect(graphic).toHaveAttribute('href', /\/original\/assets\/emoji\/icons-[0-3]\.svg#u1f3e0$/);
  await expect.poll(() => graphic.evaluate(node => (node as SVGUseElement).getBBox().width)).toBeGreaterThan(0);
  await show(page, 'grade0Menu');
  const icons = page.locator('#grade0Menu .radial-item corex-emoji use');
  await expect(icons.first()).toHaveAttribute('href', /^http:\/\/127\.0\.0\.1:\d+\/original\/assets\/emoji\//);
  await page.evaluate(() => (window as unknown as Practice).openEmbeddedTask('g0TaskDybysAzhyratu', 'tasks/dybys_azhyratu.html?v=2'));
  const replay = page.frameLocator('#g0TaskDybysAzhyratu iframe').locator('#rp');
  await expect(replay).toHaveAccessibleName('🔊 Тағы');
  await expect.poll(() => replay.locator('use').evaluate(node => (node as SVGUseElement).getBBox().width)).toBeGreaterThan(0);
  await expect(page.locator('corex-emoji corex-emoji')).toHaveCount(0);
});

test('near the old orbit breakpoint every home card avoids settings and has a usable hit target', async ({ page }) => {
  await page.setViewportSize({ width: 769, height: 561 });
  await page.goto('/');
  await expect(page.locator('.landing-orbit-toggle')).toBeHidden();
  const cards = page.locator('.landing-nav-card');
  await expect(cards).toHaveCount(7);
  for (const card of await cards.all()) {
    await expect(card).toBeInViewport({ ratio: 0.98 });
    expect(await card.evaluate(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    })).toBe(true);
  }
});

test('mobile sentence reset works without the Back button intercepting it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await show(page, 'sentenceBuilderScreen');
  const screen = page.locator('#sentenceBuilderScreen');
  const reset = screen.locator('button[onclick*="sbResetCards"]');
  const back = screen.locator(':scope .task-content-wrapper > .btn-secondary');
  await reset.scrollIntoViewIfNeeded();
  expect(await reset.evaluate(el => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  })).toBe(true);
  await reset.click();
  await back.click();
  await expect(page.locator('#sentenceModuleScreen')).toHaveClass(/active/);
});

test('reward captures keyboard focus and Escape dismisses it exactly once', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const origin = page.locator('#settingsToggle');
  await origin.focus();
  await page.evaluate(() => {
    const state = window as unknown as Practice & { rewardAdvances?: number };
    state.rewardAdvances = 0;
    state.showReward(() => { state.rewardAdvances!++; });
  });
  const dialog = page.locator('#rewardModal');
  const button = dialog.locator('button');
  await expect(dialog).toHaveAttribute('open', '');
  await expect(button).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(origin).toBeFocused();
  expect(await page.evaluate(() => (window as unknown as { rewardAdvances: number }).rewardAdvances)).toBe(1);
});

test('settings keeps both language buttons accessible in a very short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 220 });
  await page.addInitScript(() => localStorage.setItem('profileLang', 'kk'));
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await page.locator('#settingsToggle').click();
  const panel = page.locator('.practice-settings-panel');
  await expect(panel).toBeVisible();
  expect(await panel.evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(212);
  await panel.locator('[data-lang=ru]').click();
  await expect(page.locator('#settingsToggle')).toHaveAccessibleName('Настройки');
});

for (const locale of ['kk', 'ru']) {
  test(`compact public navigation labels fit their own hit areas in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 280, height: 650 });
    await page.addInitScript(lang => localStorage.setItem('locale', lang), locale);
    await page.goto('/materials');
    const dock = page.getByRole('navigation', { name: locale === 'kk' ? 'Жылдам навигация' : 'Быстрая навигация' });
    await expect(dock.getByRole('link')).toHaveCount(5);
    expect(await dock.getByRole('link').evaluateAll(links => links.every(link => {
      const r = link.getBoundingClientRect(), label = link.querySelector('span')!;
      const point = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.width >= 44 && r.height >= 44 && label.scrollWidth <= label.clientWidth + 1 && link.contains(point);
    }))).toBe(true);
    await expect(page.locator('button[aria-controls="landing-mobile-menu"]')).toBeInViewport({ ratio: 0.98 });
  });
}
