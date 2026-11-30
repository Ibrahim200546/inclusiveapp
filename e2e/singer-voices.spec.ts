import { test, expect } from './fixtures';
import { openModule, findRadialEntry } from './radial-navigation';

function fixture(frequency: number) {
  const samples = 12_000, sampleRate = 8_000;
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write('RIFF'); buffer.writeUInt32LE(buffer.length - 8, 4);
  buffer.write('WAVEfmt ', 8); buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22); buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36); buffer.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) buffer.writeInt16LE(Math.round(7000 * Math.sin(i * Math.PI * 2 * frequency / sampleRate)), 44 + 2 * i);
  return { name: 'synthetic-fixture.wav', mimeType: 'audio/wav', buffer };
}

test('grade 3 singer voices: local approved files, sound failure, replay, choices and teardown', async ({ page }) => {
  test.setTimeout(100_000);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    Math.random = () => 0.999;
    localStorage.setItem('profileLang', 'kk');
    localStorage.setItem('locale', 'kk');
    const play = HTMLMediaElement.prototype.play;
    let fail = true;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.startsWith('blob:')) {
        if (fail) { fail = false; return Promise.reject(new Error('simulated playback failure')); }
        this.playbackRate = 2;
      }
      return play.call(this);
    };
  });
  await page.goto('/practice?grade=3&lang=kk');
  await openModule(page, 'grade3Menu', 'listening');
  await (await findRadialEntry(page, 'data-activity', 'g3SingerVoices')).click();
  const exercise = page.locator('#g3SingerVoices.active');
  const feedback = exercise.getByRole('status');
  const setup = exercise.getByRole('button', { name: 'Жазбаларды дайындау' });
  const references = exercise.getByText('Ұсынылған орындаушылар', { exact: true });
  await references.click();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('profile-language-change', { detail: { lang: 'kk' } })));
  await expect(exercise.getByRole('link', { name: /Қайрат Нұртас/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=OKYZAambb88');
  await expect(exercise.getByRole('link', { name: /Димаш Құдайберген/ })).toHaveCount(1);
  await expect(exercise.getByRole('link', { name: /Роза Рымбаева/ })).toHaveCount(1);
  await exercise.getByRole('button', { name: 'Осы есімдерді енгізу' }).click();
  await expect(exercise.getByLabel('Әншінің есімі 1')).toHaveValue('Қайрат Нұртас');
  await references.click();
  const names = ['Сынақ A', 'Сынақ B', 'Сынақ C'];
  await setup.click();
  await expect(feedback).toContainText('рұқсатты растаңыз');
  for (const [index, name] of names.entries()) {
    await exercise.getByLabel('Әншінің есімі ' + (index + 1)).fill(name);
    await exercise.getByLabel('Дыбыс файлы ' + (index + 1)).setInputFiles(fixture(200));
  }
  await exercise.getByRole('checkbox').check();
  await setup.click();
  await expect(feedback).toContainText('Бір файл');
  for (let i = 1; i < names.length; i++) {
    await exercise.getByLabel('Дыбыс файлы ' + (i + 1)).setInputFiles(fixture(200 + 100 * i));
  }
  await setup.click();
  await expect(exercise.getByRole('heading', { name: 'Дауыстармен танысу' })).toBeVisible();
  await exercise.getByRole('button', { name: 'Тапсырманы бастау' }).click();
  const listen = exercise.getByRole('button', { name: '🔊 Тыңдау / қайталау' });
  const first = exercise.getByRole('button', { name: names[0], exact: true });
  await expect(first).toBeDisabled();
  await listen.click(); await expect(feedback).toContainText('Дыбыс ойналмады');
  await expect(first).toBeDisabled();
  await listen.click(); await expect(first).toBeEnabled();
  await exercise.getByRole('button', { name: names[1], exact: true }).click();
  await expect(feedback).toContainText('Қайта тыңдап');
  await expect(first).toBeDisabled();
  for (const name of names) {
    const answer = exercise.getByRole('button', { name, exact: true });
    await listen.click();
    await expect(answer).toBeEnabled();
    await answer.click();
    await expect(feedback).toHaveText('Дұрыс!');
    await exercise.getByRole('button', { name: 'Келесі', exact: true }).click();
  }
  await expect(exercise.getByRole('heading', { name: 'Аяқталды: 3 / 3' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await exercise.getByRole('button', { name: '← Артқа' }).click();
  await expect(page.locator('#curriculumCatalog.active')).toBeVisible();
  await (await findRadialEntry(page, 'data-activity', 'g3SingerVoices')).click();
  await expect(exercise.getByLabel('Әншінің есімі 1')).toHaveValue('');
});
