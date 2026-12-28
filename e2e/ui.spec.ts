import { test, expect, type Locator } from './fixtures';

async function expectHittable(control: Locator) {
  // Users can scroll short screens; check the control after bringing it into
  // the usable middle of the viewport, away from persistent navigation.
  await control.evaluate(element => element.scrollIntoView({ block: 'center', inline: 'nearest' }));
  await expect.poll(() => control.evaluate(element => {
    const box = element.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return box.width > 0 && box.height > 0 && !!hit && element.contains(hit);
  })).toBe(true);
}

const sizes = [
  { width: 320, height: 568 },
  { width: 390, height: 847 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
];

for (const viewport of sizes) for (const locale of ['kk', 'ru']) for (const theme of ['light', 'dark']) {
  test(`menu ${viewport.width}x${viewport.height} ${locale} ${theme} fits`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(({ locale, theme }) => {
      localStorage.setItem('locale', locale);
      localStorage.setItem('theme', theme);
     
    }, { locale, theme });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await expect(page.locator('[data-grade]')).toHaveCount(4);
    const layout = await page.evaluate(() => ({
      horizontal: document.documentElement.scrollWidth > innerWidth,
      barFits: Array.from(document.querySelectorAll('.menu-bar > *')).every(element => element.getBoundingClientRect().right <= innerWidth),
      cut: Array.from(document.querySelectorAll('.menu button')).filter(element => element.scrollWidth > element.clientWidth).map(element => element.textContent),
    }));
    expect(layout).toEqual({ horizontal: false, barFits: true, cut: [] });
    for (const control of await page.locator('[data-grade], .menu-modules button').all()) await expectHittable(control);
    await expectHittable(page.locator('#menuSettingsButton'));
    await expectHittable(page.locator(`#top-lang-btn-${locale === 'kk' ? 'ru' : 'kk'}`));
    await page.screenshot({ path: test.info().outputPath('menu.png') });
    expect(errors).toEqual([]);
  });
}

for (const theme of ['light', 'dark']) {
  test(`first frame uses the ${theme} menu page colour`, async ({ page }) => {
    await page.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    // Block the app script so the page is checked as it looks before React runs.
    await page.route('**/src/features/practice/main.tsx*', route => route.abort());
    await page.route('**/assets/*.js', route => route.abort());
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const paint = await page.evaluate(() => ({
      html: getComputedStyle(document.documentElement).backgroundColor,
      body: getComputedStyle(document.body).backgroundColor,
      photo: getComputedStyle(document.body, '::before').backgroundImage,
    }));
    const paper = theme === 'dark' ? 'rgb(22, 20, 42)' : 'rgb(250, 249, 246)';
    expect(paint).toEqual({ html: paper, body: paper, photo: 'none' });
  });
}

test('the old /original/index2.html address opens the menu at /', async ({ page }) => {
  await page.goto('/original/index2.html?exercise=repeat-rhythm#x');
  await page.waitForURL(url => url.pathname === '/' && url.search === '?exercise=repeat-rhythm' && url.hash === '#x');
  await page.goto('/original/index2.html');
  await page.waitForURL(url => url.pathname === '/');
  await expect(page.locator('[data-grade]')).toHaveCount(4);
});
