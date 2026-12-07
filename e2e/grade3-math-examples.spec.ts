import { test, expect } from './fixtures';
import { findRadialEntry, openGrade, openModule } from './radial-navigation';

test('grade 3 math: the embedded examples lesson opens, checks answers and returns to the catalog', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('locale', 'kk');
  });
  await page.goto('/practice');
  const parent = await openGrade(page, 3);
  await openModule(page, parent, 'math');
  await (await findRadialEntry(page, 'data-lesson', 'math-examples')).click();

  const screen = page.locator('#g3TaskMathExamples');
  await expect(screen).toHaveClass(/active/);
  const lesson = page.frameLocator('#g3TaskMathExamples iframe');
  await expect(lesson.locator('h1')).toContainText('Математика мысалдары');
  await expect(lesson.locator('#num')).toHaveText('Мысал 1 / 10');

  // First example is 2 + 2: a wrong card is rejected, the right one fills the slot.
  await lesson.locator('.card[data-v="3"]').click();
  await expect(lesson.locator('#msg')).toHaveClass(/bad/);
  await lesson.locator('.card[data-v="4"]').dragTo(lesson.locator('#slot'));
  await expect(lesson.locator('#slot')).toHaveClass(/ok/);
  await expect(lesson.locator('#slot')).toHaveText('4');
  await lesson.getByRole('button', { name: /Келесі мысал/ }).click();
  await expect(lesson.locator('#num')).toHaveText('Мысал 2 / 10');

  await screen.getByRole('button', { name: /Артқа/ }).click();
  await expect(page.locator('#curriculumCatalog')).toHaveClass(/active/);
  await expect(page.locator('#g3TaskMathExamples iframe')).toHaveAttribute('src', 'about:blank');
});
