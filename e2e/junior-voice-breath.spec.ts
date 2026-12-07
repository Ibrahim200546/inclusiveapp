import { test, expect } from './fixtures';
import { openGrade, openModule, findRadialEntry } from './radial-navigation';

for (const [locale, width, sourceGrade] of [['kk', 360, 0], ['ru', 1440, 1]] as const) {
  test(`junior intonation distinguishes . and ? with a teacher and no microphone ${locale}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(lang => {
      localStorage.setItem('profileLang', lang);
      localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true');
      let micRequests = 0;
      Object.defineProperty(window, 'card07MicRequests', { get: () => micRequests });
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { configurable: true, value: async () => {
        micRequests++; throw new Error('test: microphone should not be requested');
      } });
    }, locale);
    await page.goto('/original/index2.html');
    const menu = await openGrade(page, 0);
    await openModule(page, menu, 'speech');
    const id = sourceGrade === 0 ? 'junior-intonation' : 'junior-intonation-variant-1';
    await (await findRadialEntry(page, 'data-lesson', id)).click();
    const practice = page.locator('#curriculumPractice');
    await expect(practice).toHaveClass(/active/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    const response = practice.locator('.curriculum-options > button');
    const model = response.nth(0), confirmation = response.nth(1);
    for (const text of ['Ана келді.', 'Ана келді?']) {
      await expect(practice.locator('.curriculum-display')).toHaveText(text);
      await expect(confirmation).toBeDisabled();
      await expect(practice.locator('.curriculum-listen')).toBeHidden();
      await model.click();
      await expect(confirmation).toBeEnabled();
      await expect(practice.locator('.curriculum-next')).toBeHidden();
      await confirmation.click();
      const reward = page.locator('#rewardModal');
      await expect(reward).toBeVisible();
      await reward.locator('button').click();
    }
    await expect(practice.locator('.curriculum-summary')).toContainText(locale === 'ru' ? 'Отметка педагога: 2' : 'Педагог белгісі: 2');
    expect(await page.evaluate(() => (window as unknown as { card07MicRequests: number }).card07MicRequests)).toBe(0);
    await page.screenshot({ path: info.outputPath('junior-intonation.png') });
    await practice.locator('.curriculum-toolbar button').first().click();
    await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
  });
}

test('junior breathing menu shows only the paced contiguous rows and keeps teacher review separate', async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true');
  });
  await page.goto('/original/index2.html');
  const menu = await openGrade(page, 0);
  await openModule(page, menu, 'breathing');
  const breathing = page.locator('#curriculum-lessons [data-activity]');
  await expect(breathing).toHaveCount(1);
  await breathing.click();
  const frame = page.frameLocator('#g0TynysByOneBreath iframe');
  await expect(frame.locator('html')).toHaveAttribute('lang', 'kk');
  const review = frame.locator('#teacherBtn');
  for (const row of ['ТА', 'ТАТА', 'ТАТАТА']) {
    await frame.locator('#goBtn').click();
    await expect(frame.locator('[aria-current="step"]')).toHaveText(row);
    await expect(review).toBeDisabled();
  }
  await page.screenshot({ path: info.outputPath('junior-breathing.png') });
  await page.locator('#g0TynysByOneBreath button').click();
  await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
});

test('breathing can use a shorter preset without carrying a teacher mark to another length', async ({ page }, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => localStorage.setItem('profileLang', 'kk'));
  await page.goto('/original/index2.html');
  const menu = await openGrade(page, 0);
  await openModule(page, menu, 'breathing');
  await page.locator('#curriculum-lessons [data-activity]').click();
  const frame = page.frameLocator('#g0TynysByOneBreath iframe');
  const rows = frame.getByLabel('Жол саны');
  const review = frame.locator('#teacherBtn');
  await rows.selectOption('3');
  await expect(frame.locator('#prog')).toHaveText('0 / 3');
  for (const row of ['ТА', 'ТАТА', 'ТАТАТА']) {
    await expect(review).toBeDisabled();
    await frame.locator('#goBtn').click();
    await expect(frame.locator('[aria-current="step"]')).toHaveText(row);
  }
  await expect(review).toBeEnabled();
  expect(await frame.locator('html').evaluate(root => root.scrollWidth)).toBeLessThanOrEqual(361);
  await page.screenshot({ path: info.outputPath('junior-breathing-three-rows.png') });
  await review.click();
  await expect(review).toBeDisabled();
  await rows.selectOption('6');
  await expect(frame.locator('#prog')).toHaveText('0 / 6');
  for (let i = 0; i < 6; i++) await frame.locator('#goBtn').click();
  await expect(review).toBeEnabled();
});

test('materials opens breathing directly and retains the legacy six-row teacher timestamp', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const legacyMark = { assessment: 'teacher', at: '2026-11-01T06:15:00.000Z' };
  const key = 'eduCorex.task.v1:' + JSON.stringify(['guest', '0-1', 'one-breath-reading']);
  await page.addInitScript(() => {
    localStorage.setItem('locale', 'ru');
    localStorage.setItem('profileLang', 'ru');
  });
  await page.goto('/materials');
  await page.evaluate(({ key, legacyMark }) => localStorage.setItem(key, JSON.stringify({
    syllable: 'ТА', step: 6, viewed: { 'ТА': true }, reviewed: { 'ТА': legacyMark },
  })), { key, legacyMark });
  await page.getByRole('link', { name: 'Чтение на одном выдохе', exact: true }).click();
  await expect(page).toHaveURL(/\/original\/tasks\/bir_tinispen_oku\.html$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  const rows = page.getByLabel('Количество строк');
  const review = page.locator('#teacherBtn');
  await expect(rows).toHaveValue('6');
  await expect(page.locator('#prog')).toHaveText('6 / 6');
  await expect(review).toBeDisabled();
  await rows.selectOption('3');
  for (let i = 0; i < 3; i++) await page.locator('#goBtn').click();
  await expect(review).toBeEnabled();
  await review.click();
  await rows.selectOption('6');
  await expect(page.locator('#prog')).toHaveText('0 / 6');
  await expect(review).toHaveText('✓ Отметка педагога сохранена');
  await page.reload();
  await expect(rows).toHaveValue('6');
  await expect(review).toBeDisabled();
  const state = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || '{}'), key);
  expect(state.reviewed).toEqual({ 'ТА': legacyMark });
  expect(state.shortReviewed['ТА']).toMatchObject({ assessment: 'teacher' });
  expect(state.shortReviewed['ТА'].at).not.toBe(legacyMark.at);
});
