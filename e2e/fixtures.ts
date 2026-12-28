import { expect, test as base } from '@playwright/test';

// Layout/narration tests do not need to download 241 MB of weights per context.
// Real cold loading/inference is verified separately against the deployed worker.
export const test = base.extend({
  page: async ({ page }, providePage) => {
    // Most UI tests exercise the universal dedicated-worker fallback. Shared
    // transport and navigation lifetime have separate unit and real-model checks.
    await page.addInitScript(() => Object.defineProperty(window, 'SharedWorker', { value: undefined, configurable: true }));
    await page.route('**/js/phoneme-worker.js*', route => route.fulfill({
      contentType: 'text/javascript',
      body: `self.onmessage = ({ data }) => {
        if (data.type === 'load') self.postMessage({ id:data.id, ready:true });
        else self.postMessage({ id:data.id, segments:[] });
      };`,
    }));
    await providePage(page);
  },
});

export { expect, type Locator, type Page } from '@playwright/test';

/** Chooses a class in the menu bar; 0 is the shared section «0–1». */
export async function openClass(page: Page, grade: number) {
  const button = page.locator(`#curriculumCatalog.active [data-grade="${grade}"]`);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
}

/** Flips the theme switch inside the settings panel of the menu. */
export async function toggleTheme(page: Page) {
  const button = page.locator('#menuSettingsButton');
  if (await button.getAttribute('aria-expanded') !== 'true') await button.click();
  await page.locator('label.switch:has(#theme_toggle_input)').click();
  await page.keyboard.press('Escape');
}

/** The menu shows classes 0 and 1 together; tests switch between them directly. */
export async function selectJunior(page: Page, grade: number | string) {
  await page.evaluate(grade => (window as unknown as { CorexGrades: { selectJunior(grade: number): void } }).CorexGrades.selectJunior(grade), Number(grade));
}

type Page = import('@playwright/test').Page;

/** An answer exercise shows the verdict in its heading and bottom bar; no window opens. */
async function shownInPlace(page: Page, result: 'correct' | 'wrong') {
  const exercise = page.locator('.screen.active .exercise');
  if (!await exercise.count()) return false;
  await expect(exercise).toHaveAttribute('data-result', result);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  return true;
}

/** Moves on from the praise that follows every correct answer. */
export async function acceptPraise(page: Page) {
  if (await shownInPlace(page, 'correct')) { await page.locator('.screen.active .exercise-foot .exercise-next').click(); return; }
  const dialog = page.locator('#rewardModal');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button').click();
  await expect(dialog).toBeHidden();
}

/** Closes «Қате / Ошибка», shown by the exercises that explain a mistake in a dialog. */
export async function acceptMistake(page: Page) {
  if (await shownInPlace(page, 'wrong')) return;
  const dialog = page.locator('#errorModal');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button').click();
  await expect(dialog).toBeHidden();
}

/** Opens a thematic module of the class shown in the menu. */
export async function openModule(page: Page, module: string) {
  const button = page.locator(`#curriculumCatalog.active [data-curriculum-module="${module}"]`);
  await button.click();
  await expect(button).toHaveAttribute('aria-current', 'page');
}

/** A task of the open module; every task of a module is on one page. */
export async function findEntry(page: Page, id: string) {
  const entry = page.locator(`#curriculumCatalog :is([data-activity="${id}"], [data-lesson="${id}"])`);
  await expect(entry, `No way to ${id} in this module`).toHaveCount(1);
  return entry;
}

/** Module → exercise, the way a learner goes. */
export async function openEntry(page: Page, id: string, module: string) {
  await openModule(page, module);
  await (await findEntry(page, id)).click();
}
