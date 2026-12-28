import { test, expect } from './fixtures';

for (const locale of ['kk', 'ru'] as const) {
  test(`a sound pair shows only the sound and the answers in ${locale}`, async ({ page }) => {
    await page.addInitScript(locale => { localStorage.setItem('profileLang', locale); localStorage.setItem('locale', locale); }, locale);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => {
      type App = { CorexCurriculumContent: { lessons: { grade: number; id: string }[] }; CorexCurriculumUI: { openLesson(item: unknown, menu: string): void } };
      const app = window as unknown as App;
      app.CorexCurriculumUI.openLesson(app.CorexCurriculumContent.lessons.find(l => l.grade === 1 && l.id === 'pair-0'), 'grade0SoundsMenu');
    });
    const screen = page.locator('#curriculumPractice'), answers = screen.locator('[data-choice]');
    await expect(answers.first()).toBeDisabled();
    await expect(screen.locator('summary:visible')).toHaveCount(0);
    // The recording never ends here, so the playing state holds.
    await page.evaluate(() => { HTMLMediaElement.prototype.play = () => new Promise(() => {}); });
    await screen.locator('.curriculum-listen').click();
    await expect(answers.first()).toBeEnabled();
    await expect(screen.locator('.curriculum-actions button:visible')).toHaveCount(0);
    await expect(screen.locator('.curriculum-feedback .exercise-sr-only')).toHaveText(locale === 'ru' ? 'Слушайте…' : 'Тыңдаңыз…');
    await page.screenshot({ path: test.info().outputPath('pair.png') });
    await answers.first().click();
    await expect(screen.locator('.exercise')).toHaveAttribute('data-result', /correct|wrong/);
  });
}
