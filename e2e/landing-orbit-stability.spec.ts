import { test, expect } from './fixtures';

for (const { width, height, reducedMotion } of [{ width: 1021, height: 697, reducedMotion: "reduce" }, { width: 360, height: 740, reducedMotion: "no-preference" }, { width: 1021, height: 540, reducedMotion: "no-preference" }] as const) {
  test(`home navigation has stable hit targets at ${width}×${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('locale', 'kk'));
    await page.goto('/');
    const cards = page.locator('.landing-nav-card');
    const practice = page.locator('.landing-practice-btn');
    await expect(cards).toHaveCount(7);
    await expect(practice).toBeVisible();
    await expect(page.locator(".landing-orbit-toggle")).toBeHidden();

    const layout = () => page.locator('.landing-nav-card, .landing-practice-btn').evaluateAll(elements =>
      elements.map(element => {
        const box = element.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      }));
    const initial = await layout();
    await page.waitForTimeout(750);
    expect(await layout()).toEqual(initial);

    const first = await cards.first().boundingBox();
    if (!first) throw new Error('First navigation card is missing');
    if (width > 768 && height > 560) {
      const center = await page.locator('.landing-center-circle').boundingBox();
      if (!center) throw new Error('Practice circle is missing');
      expect(center.x + center.width / 2).toBeCloseTo(width / 2, 1);
      expect(center.y + center.height / 2).toBeCloseTo(height / 2, 1);
      expect(first.y + first.height).toBeLessThan(center.y);
      expect(initial.every(box => box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height)).toBe(true);
    }
    await page.mouse.move(first.x + first.width / 2, first.y + 2);
    await page.waitForTimeout(350);
    expect(await layout()).toEqual(initial);
    await page.mouse.click(first.x + first.width / 2, first.y + 2);
    await expect(page).toHaveURL(/\/about$/);
  });
}


test('desktop home rotates clockwise, keeps cards upright, and pauses without jumping', async ({ page }) => {
  await page.setViewportSize({ width: 1228, height: 868 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('locale', 'kk'));
  await page.goto('/');
  await page.mouse.move(0, 0);

  const orbit = page.locator('.landing-nav-orbit');
  const card = orbit.locator('a[href="/about"]');
  const center = page.locator('.landing-center-circle');
  const practice = page.locator('.landing-practice-btn');
  const toggle = page.locator('.landing-orbit-toggle');
  await expect(orbit).toHaveCSS('animation-play-state', 'running');
  await expect(toggle).toBeVisible();
  const centerBox = (await center.boundingBox())!;
  const practiceBox = await practice.boundingBox();
  const point = async () => {
    const box = (await card.boundingBox())!;
    return {
      x: box.x + box.width / 2 - (centerBox.x + centerBox.width / 2),
      y: box.y + box.height / 2 - (centerBox.y + centerBox.height / 2),
    };
  };
  const first = await point();
  const radius = Math.hypot(first.x, first.y);
  // In screen coordinates, a positive cross product is clockwise.
  await expect.poll(async () => {
    const next = await point();
    expect(Math.hypot(next.x, next.y)).toBeCloseTo(radius, 0);
    return (first.x * next.y - first.y * next.x) / radius ** 2;
  }).toBeGreaterThan(0.04);
  expect(await practice.boundingBox()).toEqual(practiceBox);
  const tilt = await page.evaluate(() => {
    const orbit = document.querySelector('.landing-nav-orbit')!;
    const card = orbit.querySelector('.landing-nav-card')!;
    return new DOMMatrix(getComputedStyle(orbit).transform)
      .multiply(new DOMMatrix(getComputedStyle(card).transform)).b;
  });
  expect(tilt).toBeCloseTo(0, 4);

  const hoveredBox = (await card.boundingBox())!;
  await page.mouse.move(hoveredBox.x + hoveredBox.width / 2, hoveredBox.y + hoveredBox.height / 2);
  await expect(orbit).toHaveCSS('animation-play-state', 'paused');
  const paused = await point();
  await page.waitForTimeout(250);
  expect(await point()).toEqual(paused);
  await page.mouse.move(0, 0);
  await expect(orbit).toHaveCSS('animation-play-state', 'running');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(card).toHaveCSS('animation-play-state', 'paused');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(card).toHaveCSS('animation-play-state', 'running');
  await toggle.press('Tab'); // switch from pointer to keyboard navigation
  await card.focus();
  await expect(card).toBeFocused();
  await expect(orbit).toHaveCSS('animation-play-state', 'paused');
  await card.press('Enter');
  await expect(page).toHaveURL(/\/about$/);
});
