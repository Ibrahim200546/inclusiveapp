import { expect, test, type Locator } from './fixtures';

async function surface(panel: Locator) {
  return panel.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, viewportWidth: innerWidth, viewportHeight: innerHeight,
      centerX: rect.x + rect.width / 2, centerY: rect.y + rect.height / 2,
      background: style.backgroundColor, borderRadius: style.borderRadius };
  });
}

for (const [width, height] of [[1350, 945], [320, 568]] as const) {
  test(`wrong and correct answer windows share centered placement and glass at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.goto('/practice', { waitUntil: 'domcontentloaded' });
    const reward = page.locator('#rewardModal');
    const dialog = page.locator('#errorModal');
    await page.evaluate(() => (window as any).showReward());
    await expect(reward).toBeVisible();
    const reference = await surface(reward.locator('.modal-content'));
    const rewardScrim = await reward.evaluate(node => {
      const css = getComputedStyle(node);
      return [css.backgroundColor, css.backdropFilter];
    });
    await reward.locator('button').click();
    await page.evaluate(() => (window as any).showWrongAnswer());
    await expect(dialog).toBeVisible();
    const wrong = await surface(dialog);
    expect(Math.abs(wrong.centerX - reference.centerX)).toBeLessThan(2);
    expect(Math.abs(wrong.centerY - reference.centerY)).toBeLessThan(2);
    expect(wrong.x).toBeGreaterThanOrEqual(15);
    expect(wrong.x + wrong.width).toBeLessThanOrEqual(wrong.viewportWidth - 15);
    expect(wrong.y + wrong.height).toBeLessThanOrEqual(wrong.viewportHeight - 15);
    expect(wrong.background).toBe(reference.background);
    expect(wrong.background).toBe('rgba(255, 255, 255, 0.25)');
    expect(wrong.borderRadius).toBe(reference.borderRadius);
    expect(await dialog.evaluate(node => {
      const css = getComputedStyle(node, '::backdrop');
      return [css.backgroundColor, css.backdropFilter];
    })).toEqual(rewardScrim);
    await page.screenshot({ path: info.outputPath('wrong-answer.png') });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
}

test('leaving an exercise cancels its pending reward continuation', async ({ page }) => {
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const count = await page.evaluate(() => {
    const app = window as any;
    let advanced = 0;
    app.showReward(() => advanced++);
    app.showScreen('grade0Menu');
    app.closeModal();
    return advanced;
  });
  expect(count).toBe(0);
  await expect(page.locator('#rewardModal')).toBeHidden();
});

test('embedded sound discrimination moves to the next pair on reward dismissal', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .01; });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => (window as any).openEmbeddedTask('g0TaskDybysAzhyratu', 'tasks/dybys_azhyratu.html?v=2'));
  const frame = page.frameLocator('#g0TaskDybysAzhyratu iframe'), pair = frame.locator('.pick');
  const first = await pair.textContent();
  for (let i = 0; i < 4; i++) {
    if (i) await expect(frame.locator('#q .ask span')).toHaveText('⭐'.repeat(i));
    await frame.locator('#q [data-i="0"]').click();
  }
  const reward = page.locator('#rewardModal');
  await expect(reward).toBeVisible();
  await expect(pair).toHaveText(first!);
  await reward.locator('button').click();
  await expect(pair).not.toHaveText(first!);
  await expect(reward).toBeHidden();
});
