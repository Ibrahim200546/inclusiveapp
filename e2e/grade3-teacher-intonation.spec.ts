import { expect, test } from './fixtures';
import { findRadialEntry, openGrade, openModule } from './radial-navigation';

function wave(pitch: number, name: string) {
  const rate = 8000, frames = 4000, bytes = Buffer.alloc(44 + frames * 2);
  bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(rate * 2, 28);
  bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36); bytes.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i++) bytes.writeInt16LE(Math.round(700 * Math.sin(i * 2 * Math.PI * pitch / rate)), 44 + i * 2);
  return { name: name + '.wav', mimeType: 'audio/wav', buffer: bytes };
}

test('teacher intonation uses a complete local set, saves separately and can return to original recordings', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const played: string[] = [];
  const outgoing: string[] = [];
  page.on('request', request => { if (request.method() === 'POST') outgoing.push(request.url()); });
  await page.exposeFunction('trackIntonationPlayback', (source: string) => played.push(source));
  await page.addInitScript(() => {
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('locale', 'kk');
    localStorage.setItem('eduCorexGuestLoginNoticeShown', 'true');
    const names = new Map<string, string>();
    const create = URL.createObjectURL;
    URL.createObjectURL = function (file) {
      const url = create.call(URL, file);
      if (file instanceof File) names.set(url, file.name);
      return url;
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (names.has(this.src) || /(?:\/intonation\/|\/kk-human\/)/.test(this.src)) {
        void (window as unknown as { trackIntonationPlayback(source: string): void }).trackIntonationPlayback(names.get(this.src) || this.src);
      }
      return play.call(this);
    };
  });
  await page.goto('/practice', { waitUntil: 'domcontentloaded' });
  await openModule(page, await openGrade(page, 3), 'speech');
  await (await findRadialEntry(page, 'data-activity', 'g3Task2')).click();
  const lesson = page.locator('#g3Task2.active');
  const panel = lesson.locator('[data-intonation-setup]');
  const listen = lesson.locator('[data-speech-play]');
  const answerButtons = lesson.locator('[data-speech-answer]');
  const sample = (name: string) => panel.locator('[data-intonation-sample="' + name + '"]');
  await expect(panel).not.toHaveAttribute('open', '');
  await panel.locator('summary').click();
  await expect(panel).toHaveAttribute('open', '');
  await sample('question').setInputFiles(wave(120, 'question'));
  await expect(lesson.getByRole('status')).toContainText('1/3');
  // The same bytes under a different filename are still a duplicate.
  await sample('statement').setInputFiles(wave(120, 'renamed'));
  await expect(lesson.getByRole('status')).toContainText('Осы файл таңдалған');
  await listen.click();
  await expect(answerButtons.first()).toBeEnabled({ timeout: 20_000 });
  expect(played.at(-1)).toMatch(/\/sounds\//);

  await sample('statement').setInputFiles(wave(210, 'statement'));
  await expect(lesson.getByRole('status')).toContainText('2/3');
  await sample('exclamation').setInputFiles(wave(330, 'exclamation'));
  await expect(panel).not.toHaveAttribute('open', '');
  await expect(lesson.getByRole('status')).toContainText('үш жазбасы дайын');
  await expect(answerButtons.first()).toBeDisabled();
  await page.screenshot({ path: info.outputPath('grade3-intonation-teacher-ready-390.png') });

  const ids = new Set<string>();
  for (let i = 0; i < 3; i++) {
    await listen.click();
    await expect(answerButtons.first()).toBeEnabled();
    const id = played.at(-1)!.split('.')[0];
    ids.add(id);
    await lesson.locator('[data-speech-answer="' + id + '"]').click();
    const reward = page.locator('#rewardModal.active button').first();
    await expect(reward).toBeVisible();
    await reward.click();
  }
  expect([...ids].sort()).toEqual(['exclamation', 'question', 'statement']);
  const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('eduCorex.learning.v1:guest') || '{}'));
  const saved = await progress();
  expect(saved['grade:3:table:12:listening:3.1.1.2:teacher']).toMatchObject({ grade: 3, table: 12, completed: 3 });
  expect(saved['grade:3:table:12:listening:3.1.1.2']).toBeUndefined();

  await lesson.getByRole('button', { name: /Артқа/ }).click();
  await (await findRadialEntry(page, 'data-activity', 'g3Task2')).click();
  expect(await progress()).toEqual(saved);
  await panel.locator('summary').click();
  await panel.locator('[data-intonation-default]').click();
  await listen.click();
  await expect(answerButtons.first()).toBeEnabled({ timeout: 20_000 });
  expect(played.at(-1)).toMatch(/\/sounds\//);
  expect(outgoing).toEqual([]);
});
