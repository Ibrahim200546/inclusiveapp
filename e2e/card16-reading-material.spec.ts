import { expect, test } from './fixtures';
import { findRadialEntry, openGrade, openModule } from './radial-navigation';

test('grade 4 teacher-supplied text supports line and whole practice without storage or self-award', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('locale', 'kk');
    localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true');
  });
  const sample = 'ТЕСТ Бірінші жол\nТЕСТ Екінші жол';
  const payloads: string[] = [];
  page.on('request', request => { if (request.postData()) payloads.push(request.postData()!); });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  const grade = await openGrade(page, 4);
  await openModule(page, grade, 'comprehension');
  await (await findRadialEntry(page, 'data-activity', 'g4Task3')).click();
  const screen = page.locator('#g4Task3');
  const dialog = page.locator('#g4ReadingMaterial');
  const text = screen.locator('#g4PoemText');

  await screen.getByRole('button', { name: 'Өлең қосу' }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Өлеңді ашу' }).click();
  await expect(dialog.getByRole('status')).toContainText('2–8 жол');
  await dialog.getByLabel('Өлең жолдары').fill(sample);
  await dialog.getByRole('button', { name: 'Өлеңді ашу' }).click();
  await expect(text).toHaveText('ТЕСТ Бірінші жол');
  await expect(screen.locator('#g4ReadingConfirmed')).toBeDisabled();
  await expect(screen.getByRole('button', { name: 'Алдыңғы жол' })).toBeDisabled();
  await screen.getByRole('button', { name: 'Келесі жол' }).click();
  await expect(text).toHaveText('ТЕСТ Екінші жол');
  await expect(screen.locator('#g4PoemPosition')).toHaveText('2 / 2');
  await expect(page.locator('#rewardModal')).not.toHaveClass(/active/);

  await screen.getByRole('button', { name: 'Өлең қосу' }).click();
  await expect(dialog.getByLabel('Өлең жолдары')).toHaveValue(sample);
  await dialog.getByLabel('Оқу тәсілі').selectOption('whole');
  await dialog.getByRole('button', { name: 'Өлеңді ашу' }).click();
  await expect(text).toHaveText('ТЕСТ Бірінші жол ТЕСТ Екінші жол');
  await expect(screen.locator('#g4PoemLines')).toBeHidden();
  await expect(screen.locator('#g4ReadingConfirmed')).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.screenshot({ path: info.outputPath('card16-teacher-reading-320.png') });

  await screen.locator('button[onclick*="grade4Menu"]').click();
  await expect(text).toHaveText('');
  expect(payloads.some(payload => payload.includes('ТЕСТ'))).toBe(false);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('ТЕСТ');
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain('ТЕСТ');
});
