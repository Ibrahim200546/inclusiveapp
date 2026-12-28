import { acceptMistake, acceptPraise, test, expect } from './fixtures';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
   
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('locale', 'kk');
  });
});

test('the menu shows the title, four classes, language and settings in both languages', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  for (let load = 0; load < 2; load++) {
    if (load) await page.reload();
    const menu = page.locator('#curriculumCatalog .menu[data-react-owned="true"]');
    await expect(menu).toHaveCount(1);
    await expect(menu.locator('.menu-brand')).toHaveText('Сиқырлы дыбыстар әлемі');
    await expect(menu.locator('[data-grade]')).toHaveText(['0–1', '2', '3', '4']);
    await expect(page.locator('.top-right-controls')).toHaveCount(0);
    await page.locator('#top-lang-btn-ru').click();
    await expect(page.locator('#top-lang-btn-ru')).toHaveAttribute('aria-pressed', 'true');
    await expect(menu.locator('.menu-brand')).toHaveText('Волшебный мир звуков');
    await expect(menu.locator('h1')).toHaveText('Слушаем');
    await page.locator('#top-lang-btn-kk').click();
    await expect(menu.locator('h1')).toHaveText('Тыңдау');
  }
  expect(errors).toEqual([]);
});

test('typed navigation owns showScreen, validates targets and stops audio on leave', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');

  const result = await page.evaluate(() => {
    type Legacy = Window & { showScreen: (id: string) => void; _activeAudios: HTMLAudioElement[] };
    const app = window as unknown as Legacy;
    const audio = new Audio();
    let paused = 0;
    audio.pause = () => { paused++; };
    app._activeAudios.push(audio);

    let reassignment = '';
    try { app.showScreen = () => undefined; } catch (error) { reassignment = (error as Error).message; }
    let unknown = '';
    try { app.showScreen('missingScreen'); } catch (error) { unknown = (error as Error).message; }
    const activeAfterUnknown = document.querySelector('.screen.active')?.id;

    app.showScreen('g0TaskFrog');
    return {
      paused,
      reassignment,
      unknown,
      activeAfterUnknown,
      active: Array.from(document.querySelectorAll('.screen.active')).map(screen => screen.id),
    };
  });

  expect(result.reassignment).toContain('owned by practice navigation');
  expect(result.unknown).toBe('Unknown practice screen: missingScreen');
  expect(result.activeAfterUnknown).toBe('curriculumCatalog');
  expect(result.paused).toBeGreaterThan(0);
  expect(result.active).toEqual(['g0TaskFrog']);
  await expect(page.locator('.menu')).toBeHidden();

  await page.evaluate(() => (window as unknown as { showScreen(id: string): void }).showScreen('levelsScreen'));
  await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
  await expect(page.locator('.menu')).toBeVisible();
  expect(errors).toEqual([]);
});

test('menu settings keep theme, accessibility and language across reloads', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const settings = page.locator('#menuSettingsButton');
  const theme = page.locator('#theme_toggle_input');
  await settings.click();
  await expect(settings).toHaveAttribute('aria-expanded', 'true');
  // The styled checkbox is visually hidden; activate its visible label.
  await page.locator('label.switch:has(#theme_toggle_input)').click();
  await expect(theme).toBeChecked();
  await expect(page.locator('body')).toHaveClass(/theme-dark/);
  const large = page.getByRole('switch', { name: /Ірі мәтін/ });
  await large.click();
  await expect(large).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveClass(/sv-large-text/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.menu-settings-panel')).toHaveCount(0);
  await expect(settings).toBeFocused();

  await page.reload();
  await expect(page.locator('body')).toHaveClass(/theme-dark/);
  await expect(page.locator('html')).toHaveClass(/sv-large-text/);
  await page.locator('#top-lang-btn-ru').click();
  await expect(page.locator('#top-lang-btn-ru')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.menu-brand')).toContainText('Волшебный');
  await page.locator('#top-lang-btn-kk').click();
  await expect(page.locator('#top-lang-btn-ru')).toHaveAttribute('aria-pressed', 'false');
  await settings.click();
  await expect(theme).toBeChecked();
  await page.locator('label.switch:has(#theme_toggle_input)').click();
  await expect(page.locator('body')).not.toHaveClass(/theme-dark/);
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
  expect(errors).toEqual([]);
});

test('praise and the mistake dialog open one at a time, and there are no coins or profile', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.top-right-controls .profile-btn, #topProfileImg, #coinCount')).toHaveCount(0);
  await page.evaluate(() => {
    const app = window as unknown as { showReward(next: () => void): void; praised: number };
    app.praised = 0;
    for (let call = 0; call < 2; call++) app.showReward(() => { app.praised++; });
  });
  await acceptPraise(page);
  expect(await page.evaluate(() => (window as unknown as { praised: number }).praised)).toBe(1);
  await page.evaluate(() => (window as unknown as { showWrongAnswer(): void }).showWrongAnswer());
  await acceptMistake(page);
});
