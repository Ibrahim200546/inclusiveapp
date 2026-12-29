import { mathExamples } from '../src/features/practice/lessons/mathTasks';
import { sentences } from '../src/features/practice/lessons/sentenceSigns';
import { acceptMistake, acceptPraise, expect, openEntry, test, type Page } from './fixtures';

const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const found: string[] = []; errors.set(page, found);
  page.on('pageerror', error => found.push(error.message));
});
test.afterEach(async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors.get(page)).toEqual([]);
});
/** A teacher's link opens a class at once; `grade=0-1` is the shared junior section. */
async function openLink(page: Page, grade: '0-1' | '2' | '3' | '4', lang = 'ru') {
  await page.goto(`/?grade=${grade}&lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator(`#curriculumCatalog.active [data-grade="${grade === '0-1' ? 0 : grade}"]`)).toHaveAttribute('aria-pressed', 'true');
}

test('a class link opens its menu in the requested language', async ({ page }) => {
  await openLink(page, '3', 'kk');
  const listening = page.locator('[data-curriculum-module="listening"]');
  await expect(listening).toContainText('Тыңдау');
  await openLink(page, '0-1', 'ru');
  await expect(listening).toContainText('Слушаем');
  await page.goto('/?grade=9', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#curriculumCatalog.active [data-grade="0"]')).toHaveAttribute('aria-pressed', 'true');
});

test('stressed letters can be hidden for a self-check and opened one by one', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openLink(page, '0-1'); await openEntry(page, 'g0SentenceEkpin', 'sentence');
  const screen = page.locator('#g0SentenceEkpin'), cards = screen.locator('.stress-card');
  await expect(cards.first()).toBeVisible();
  const toggle = screen.locator('.stress-toggle');
  await toggle.click(); await expect(toggle).toHaveAttribute('aria-pressed', 'true'); await expect(screen.locator('.stress-hidden')).toBeVisible();
  const word = await cards.first().getAttribute('aria-label');
  await cards.first().click();
  const dialog = screen.locator('dialog'); await expect(dialog).toHaveAttribute('aria-label', word!);
  await page.keyboard.press('ArrowRight'); await expect(dialog).not.toHaveAttribute('aria-label', word!);
  await page.keyboard.press('ArrowLeft'); await expect(dialog).toHaveAttribute('aria-label', word!);
  await page.keyboard.press('Escape'); await expect(dialog).toBeHidden(); await expect(cards.first()).toBeFocused();
});

test('maths cards answer by click and by dragging; a mistake allows another try', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openLink(page, '2'); await openEntry(page, 'math-misaldary', 'math');
  const screen = page.locator('#g2MathMisaldary'), card = (value: number) => screen.locator(`[data-value="${value}"]`);
  const status = screen.getByRole('status'), next = screen.locator('.exercise-next');
  const [first, second] = mathExamples;
  await card(first.wrong[0]).click(); await expect(status).toContainText('Ошибка'); await expect(next).toHaveCount(0);
  await card(first.answer).click(); await expect(status).toContainText('Верно'); await next.click();
  await expect(screen.locator('.math-equation')).toContainText(second.task);
  await card(second.answer).scrollIntoViewIfNeeded();
  const from = (await card(second.answer).boundingBox())!, to = (await screen.locator('.math-slot').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2); await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 }); await page.mouse.up();
  await expect(status).toContainText('Верно'); await expect(screen.locator('.math-slot')).toHaveText(String(second.answer));
  // Only the second example was right at once.
  await expect(screen.locator('.lesson-stats')).toContainText('1');
});

test('punctuation keeps Kazakh sentences and moves on when asked', async ({ page }) => {
  await openLink(page, '2'); await openEntry(page, 'g2-punctuation', 'speech');
  const screen = page.locator('#g2Punctuation'), sentence = screen.locator('.punctuation-sentence');
  const text = await sentence.innerText(), answer = sentences.find(([value]) => value === text)![1];
  const wrong = ['?', '!', '.'].find(sign => sign !== answer)!;
  await screen.locator(`[data-sign="${wrong}"]`).click(); await acceptMistake(page);
  await expect(screen.locator(`[data-sign="${wrong}"]`)).toBeDisabled(); await expect(sentence).toHaveText(text);
  await screen.locator(`[data-sign="${answer}"]`).click();
  await expect(sentence).toHaveText(text + answer); await acceptPraise(page);
  await expect(sentence).not.toHaveText(text); await expect(screen.locator('.lesson-stats')).toContainText('0 / '); await expect(screen.locator('.exercise-count')).toHaveText('2 / 10');
});

test('close sounds open the answer with the recording and reach the praise in four rounds', async ({ page }) => {
  test.setTimeout(90_000);
  await openLink(page, '0-1'); await openEntry(page, 'dybys-azhyratu', 'speech');
  const screen = page.locator('#g0TaskDybysAzhyratu'), answers = screen.locator('[data-answer]');
  for (let round = 1; round <= 4; round++) {
    await expect(answers.first()).toBeEnabled({ timeout: 15_000 });
    await expect(screen.locator('.exercise-count')).toHaveText(`${round} / 4`);
    await answers.first().click();
    if (!await screen.locator('.exercise[data-result="correct"]').count()) await answers.last().click();
    if (round < 4) await acceptPraise(page);
  }
  const pair = await screen.locator('.sound-pairs-current strong').innerText();
  await acceptPraise(page); await expect(screen.locator('.sound-pairs-current strong')).not.toHaveText(pair);
});

test('sentences grow word by word and the silence of the device is explained', async ({ page }) => {
  await openLink(page, '0-1'); await openEntry(page, 'speech-pyramids', 'speech');
  const screen = page.locator('#speechPyramids'), rows = screen.locator('.speech-pyramids-rows li');
  const centre = screen.locator('.speech-pyramids-next');
  await expect(centre).toBeDisabled();
  await screen.locator('[data-chain="0"]').click(); await expect(rows).toHaveCount(1);
  await centre.click(); await expect(rows).toHaveCount(2);
  await expect(rows.last().locator('mark')).not.toHaveCount(0);
  await screen.locator('[data-chain="1"]').click(); await expect(rows).toHaveCount(1);
});

/** Answers the current question without knowing it: a mistake leads to a new listen. */
async function solve(page: Page, screen: string) {
  const root = page.locator(screen), cards = root.locator('.sound-quiz-card');
  const ids = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-answer')!));
  let mistakes = 0;
  for (const id of ids) {
    if (await root.locator('.sound-quiz-listen:not(:disabled)').count() && await cards.first().isDisabled()) await root.locator('.sound-quiz-listen').click();
    await expect(cards.first()).toBeEnabled({ timeout: 30_000 });
    await root.locator(`[data-answer="${id}"]`).click();
    // The lesson ignores a second answer within 350 ms as a double tap.
    await expect(async () => {
      if (!await root.locator('.exercise[data-result]').count()) await root.locator('.sound-quiz-submit').click({ timeout: 1000 });
      await expect(root.locator('.exercise[data-result]')).toHaveCount(1, { timeout: 200 });
    }).toPass({ timeout: 8000 });
    if (await root.locator('.exercise[data-result="correct"]').count()) { await acceptPraise(page); return mistakes; }
    await acceptMistake(page); await expect(cards.first()).toBeDisabled(); mistakes++;
  }
  throw new Error('No card was accepted');
}

test('grade 3 recognises singers from local recordings', async ({ page }) => {
  test.setTimeout(240_000);
  const requests: string[] = []; page.on('request', request => requests.push(request.url()));
  await openLink(page, '3'); await openEntry(page, 'g3SingerVoices', 'listening');
  const screen = page.locator('#g3SingerVoices');
  await expect(screen.locator('.sound-quiz-card')).toHaveCount(3); await expect(screen.locator('.sound-quiz-card').first()).toBeDisabled();
  let mistakes = 0;
  for (let question = 0; question < 6; question++) mistakes += await solve(page, '#g3SingerVoices');
  await expect(screen.locator('.sound-quiz-done')).toContainText(`Попыток: ${6 + mistakes}`);
  const origin = new URL(page.url()).origin;
  expect(requests.filter(url => /^https?:/.test(url) && new URL(url).origin !== origin)).toEqual([]);
});

test('grade 3 recognises folk songs from local recordings', async ({ page }) => {
  test.setTimeout(120_000);
  await openLink(page, '3'); await openEntry(page, 'g3FolkSongs', 'listening');
  const screen = page.locator('#g3FolkSongs'), pictures = screen.locator('.sound-quiz-picture img');
  await expect(screen.locator('.sound-quiz-card')).toHaveCount(3); await expect(screen.locator('.sound-quiz-card').first()).toBeDisabled();
  await expect(pictures).toHaveCount(3);
  await expect.poll(() => pictures.evaluateAll(nodes => nodes.every(node => (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
  let mistakes = 0;
  for (let question = 0; question < 3; question++) mistakes += await solve(page, '#g3FolkSongs');
  await expect(screen.locator('.sound-quiz-done')).toContainText(`Попыток: ${3 + mistakes}`);
});

test('grade 3 instruments ask for an explicit answer and save the result', async ({ page }) => {
  test.setTimeout(120_000);
  await openLink(page, '3'); await openEntry(page, 'g0Task3', 'listening');
  const screen = page.locator('#g0Task3');
  await expect(screen.locator('.sound-quiz-card').first()).toBeVisible();
  await expect(screen.locator('.sound-quiz-progress')).toContainText('1 / ');
  await solve(page, '#g0Task3');
  await expect(screen.locator('.sound-quiz-progress')).toContainText('2 / ');
  expect(await page.evaluate(() => Object.values(localStorage).some(value => value.includes('instruments')) || Object.keys(localStorage).some(key => key.includes('instruments')))).toBe(true);
});
