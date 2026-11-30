import { test, expect } from './fixtures';
import { findRadialEntry, openGrade, openModule } from './radial-navigation';

test('grade 3 math: recognize a term, calculate, and compose with a teacher', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('locale', 'kk');
  });
  await page.goto('/practice');
  const parent = await openGrade(page, 3);
  await openModule(page, parent, 'math');
  await (await findRadialEntry(page, 'data-lesson', 'g3-term-practice')).click();
  const practice = page.locator('#curriculumPractice');
  const meaning = practice.locator('[data-choice="Екі сөредегі кітаптардың жалпы саны"]');
  const listen = practice.getByRole('button', { name: '🔊 Тыңдау', exact: true });
  const next = async () => {
    const reward = page.locator('#rewardModal');
    if (await reward.isVisible()) await reward.locator('button').click();
    await practice.getByRole('button', { name: 'Келесі', exact: true }).click();
  };
  await expect(meaning).toBeDisabled();
  await listen.click();
  await expect(meaning).toBeEnabled({ timeout: 15000 });
  await meaning.click();
  await next();
  const ten = practice.locator('[data-choice="10"]');
  await ten.click();
  await next();
  await expect(practice.getByText(/өз есебіңді құрастыр/)).toBeVisible();
  await expect(practice.locator('[data-choice]')).toHaveCount(0);
  await practice.getByRole('button', { name: 'Педагог: есеп құрастырылды' }).click();
  await next();
  await expect(practice.getByText(/Сөз мағынасы: 1\/1.*Есептеу: 1\/1/)).toBeVisible();
  await expect(practice.getByText(/Педагог белгісі: 1/)).toBeVisible();
});
