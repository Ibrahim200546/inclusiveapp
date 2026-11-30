/* Local, teacher-curated singer voice recognition; no accounts, upload or voice cloning. */
(() => {
  'use strict';
  const root = document.getElementById('g3SingerVoices');
  if (!root) return;
  const ru = () => window.getProfileLang?.() === 'ru';
  const tr = (kk, russian) => ru() ? russian : kk;
  // These are listening references, not copies licensed for redistribution.
  const suggested = [
    { kk: 'Қайрат Нұртас', ru: 'Кайрат Нуртас', song: 'Ауырмайды жүрек', sample: 'take-a', url: 'https://www.youtube.com/watch?v=OKYZAambb88' },
    { kk: 'Димаш Құдайберген', ru: 'Димаш Кудайберген', song: 'Дайдидау', sample: 'take-b', url: 'https://www.youtube.com/watch?v=BTXIxXPee3U' },
    { kk: 'Роза Рымбаева', ru: 'Роза Рымбаева', song: 'Әлия', sample: 'take-c', url: 'https://qazaqstan.tv/ru/videos/220833' },
  ];
  const shuffle = items => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  let player, timer, paths = [], bank = [], order = [], round = 0, heard = false, correct = false;
  let previewMode = false, active = false, selectedPack = false, revision = 0;
  let ui, displayedLanguage, pending = false;

  function add(parent, tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function button(parent, label, action, className = 'btn btn-secondary') {
    const control = add(parent, 'button', label);
    control.className = className;
    if (control.classList.contains('btn')) control.style.cssText = 'min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere;';
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  }
  function announce(kk, russian) { ui.feedback.textContent = tr(kk, russian); }
  function stop() {
    clearTimeout(timer);
    if (!player) return;
    const current = player;
    player = null;
    current.onended = current.onerror = current.onpause = null;
    current.pause();
    current.removeAttribute('src');
    current.load();
  }
  function revokePaths() {
    for (const path of paths) URL.revokeObjectURL(path);
    paths = [];
  }
  function cleanup() {
    revision++;
    pending = false;
    stop();
    revokePaths();
    bank = [];
    order = [];
    selectedPack = false;
    root.replaceChildren();
  }

  function setPack(usePack) {
    revision++;
    pending = false;
    stop();
    revokePaths();
    order = [];
    round = 0;
    heard = correct = false;
    selectedPack = usePack;
    bank = usePack ? suggested.map(item => ({
      item, name: tr(item.kk, item.ru),
      src: new URL('sounds/singer-voices/' + item.sample + '.mp3', document.baseURI).href,
    })) : [];
    present();
    if (usePack) preview();
  }

  async function validateClip(file, decoder, fingerprints) {
    if (!file || file.size === 0 || file.size > 12 * 1024 * 1024) throw new Error('file');
    const bytes = await file.arrayBuffer();
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const fingerprint = Array.from(new Uint8Array(hash)).join(',');
    if (fingerprints.has(fingerprint)) throw new Error('duplicate');
    fingerprints.add(fingerprint);
    const decoded = await decoder.decodeAudioData(bytes);
    if (!(decoded.duration >= 1 && decoded.duration <= 30)) throw new Error('duration');
    // Reject silence and DC offset, allowing a real clip to contain some silence.
    for (let channel = 0; channel < decoded.numberOfChannels; channel++) {
      const values = decoded.getChannelData(channel);
      const edge = Math.min(Math.floor(values.length / 10), Math.ceil(decoded.sampleRate * .02));
      let minimum = Infinity, maximum = -Infinity;
      for (let offset = edge; offset < values.length - edge; offset++) {
        minimum = Math.min(minimum, values[offset]);
        maximum = Math.max(maximum, values[offset]);
        if (maximum - minimum > 2 / 32768) return;
      }
    }
    throw new Error('silence');
  }
  async function prepare() {
    if (pending) return;
    const names = ui.inputs.map(({ name }) => name.value.normalize('NFC').trim().replace(/\s+/g, ' '));
    const files = ui.inputs.map(({ audio }) => audio.files[0]);
    if (!ui.approved.checked || names.some(name => !name) || files.some(file => !file)) {
      announce('Барлық есім мен файлды енгізіп, рұқсатты растаңыз.', 'Укажите все имена и файлы и подтвердите разрешение.');
      return;
    }
    if (new Set(names.map(name => name.toLocaleLowerCase())).size !== names.length) {
      announce('Үш түрлі әншінің есімін жазыңыз.', 'Укажите имена трёх разных певцов.');
      return;
    }
    const token = ++revision;
    pending = true;
    ui.prepare.disabled = true;
    let decoder;
    try {
      announce('Жазбаларды тексеріп жатырмыз…', 'Проверяем записи…');
      decoder = new (window.AudioContext || window.webkitAudioContext)();
      const fingerprints = new Set();
      for (const file of files) {
        if (token !== revision) return;
        await validateClip(file, decoder, fingerprints);
      }
      if (token !== revision || !active || !root.classList.contains('active')) return;
      bank = names.map((name, i) => {
        const src = URL.createObjectURL(files[i]);
        paths.push(src);
        return { name, src };
      });
      ui.setup.hidden = true;
      preview();
    } catch (error) {
      if (token !== revision) return;
      revokePaths();
      bank = [];
      if (error.message === 'duplicate') announce('Бір файл бірнеше рет таңдалған.', 'Один и тот же файл выбран несколько раз.');
      else if (error.message === 'silence') announce('Жазбаның бірінде дыбыс жоқ.', 'В одной из записей нет звука.');
      else announce('Жазба ашылмады. 1–30 секундтық дыбыс файлын таңдаңыз (12 МБ-қа дейін).', 'Запись не открылась. Выберите аудиофайл длиной 1–30 секунд, до 12 МБ.');
    } finally {
      if (decoder) decoder.close().catch(() => {});
      if (token === revision) {
        pending = false;
        ui.prepare.disabled = false;
      }
    }
  }
  function update() {
    for (const control of ui.answers.querySelectorAll('.singer-voices-choice')) control.disabled = !heard || correct;
    if (ui.listen) ui.listen.disabled = correct;
    if (ui.next) ui.next.disabled = !correct;
  }
  function play(clip, graded) {
    if (!active || document.hidden) return;
    stop();
    heard = false;
    update();
    announce('Жазбаны тыңдаңыз.', 'Послушайте запись.');
    const current = new Audio();
    player = current;
    function failed() {
      if (player !== current) return;
      stop();
      heard = false;
      update();
      announce('Дыбыс ойналмады. Қайта тыңдап көріңіз.', 'Не удалось воспроизвести звук. Попробуйте ещё раз.');
    }
    current.onended = () => {
      if (player !== current) return;
      stop();
      if (!active || document.hidden || !root.classList.contains('active')) return;
      heard = graded;
      update();
      if (graded) announce('Кім ән айтты?', 'Кто пел?');
      else announce('Жазба аяқталды.', 'Запись завершилась.');
    };
    current.onerror = failed;
    current.onpause = () => { if (!current.ended) failed(); };
    current.src = clip.src;
    timer = setTimeout(failed, 36000);
    try { Promise.resolve(current.play()).catch(failed); } catch (_) { failed(); }
  }
  function preview() {
    stop();
    previewMode = true;
    ui.listen = ui.next = null;
    ui.feedback.textContent = '';
    ui.panel.replaceChildren();
    ui.answers.replaceChildren();
    ui.answers.hidden = true;
    ui.actions.replaceChildren();
    add(ui.panel, 'h2', tr('Дауыстармен танысу', 'Знакомство с голосами'));
    for (const clip of bank) {
      button(ui.panel, '🔊 ' + clip.name, () => play(clip, false)).setAttribute('data-no-ru-voiceover', '');
    }
    button(ui.panel, tr('Тапсырманы бастау', 'Начать задание'), () => {
      order = shuffle(bank);
      round = 0;
      question();
      ui.listen.focus();
    });
  }
  function question() {
    stop();
    previewMode = false;
    heard = correct = false;
    ui.panel.replaceChildren();
    ui.answers.replaceChildren();
    ui.answers.hidden = true;
    ui.actions.replaceChildren();
    ui.listen = ui.next = null;
    if (round === order.length) {
      add(ui.panel, 'h2', tr('Аяқталды: 3 / 3', 'Завершено: 3 / 3'));
      announce('Барлық дауысты таптыңыз!', 'Вы узнали все голоса!');
      button(ui.panel, tr('Қайта бастау', 'Начать заново'), preview).focus();
      return;
    }
    const target = order[round];
    add(ui.panel, 'h2', tr('Кім ән айтты?', 'Кто пел?') + ' · ' + (round + 1) + ' / ' + order.length);
    ui.answers.hidden = false;
    ui.listen = button(ui.answers, '🔊', () => play(target, true), 'singer-voices-listen');
    ui.listen.setAttribute('data-no-ru-voiceover', '');
    ui.listen.setAttribute('aria-label', tr('🔊 Тыңдау / қайталау', '🔊 Слушать / повторить'));
    for (const [index, clip] of shuffle(bank).entries()) {
      const answer = button(ui.answers, clip.name, () => {
        if (!heard || correct || !root.classList.contains('active')) return;
        ui.feedback.textContent = '';
        if (clip !== target) {
          heard = false;
          update();
          if (!window.showWrongAnswer?.(ui.listen)) {
            announce('Қате', 'Ошибка');
            ui.listen.focus();
          }
          return;
        }
        correct = true;
        answer.classList.add('singer-voices-correct');
        update();
        window.showReward?.();
        const next = ui.next;
        const continueButton = document.querySelector('#rewardModal.active button');
        if (continueButton) {
          continueButton.focus();
          continueButton.addEventListener('click', () => {
            if (next.isConnected && root.classList.contains('active')) next.focus();
          }, { once: true });
        } else next.focus();
      }, 'singer-voices-choice');
      answer.setAttribute('data-no-ru-voiceover', '');
      answer.dataset.position = String(index);
    }
    ui.next = button(ui.actions, tr('Келесі', 'Далее'), () => {
      if (!correct) return;
      round++;
      question();
      ui.listen?.focus();
    });
    announce('Алдымен жазбаны толық тыңдаңыз.', 'Сначала прослушайте запись до конца.');
    update();
  }
  function present() {
    displayedLanguage = ru() ? 'ru' : 'kk';
    root.replaceChildren();
    const wrap = add(root, 'div');
    wrap.style.cssText = 'box-sizing:border-box;width:min(100%,680px);margin:0 auto;max-height:100dvh;overflow:auto;padding:16px 16px 110px;overflow-wrap:anywhere;scroll-padding-block:16px 110px;';
    button(wrap, tr('← Артқа', '← Назад'), () => window.showScreen('grade3Menu'));
    add(wrap, 'h1', tr('Әншілердің дауысы', 'Голоса певцов'));
    button(wrap, selectedPack ? tr('Педагогке: өз жазбаларын таңдау', 'Педагогу: выбрать свои записи')
      : tr('Дайын жазбаларға оралу', 'Вернуться к готовым записям'), () => setPack(!selectedPack));
    const setup = add(wrap, 'fieldset');
    setup.hidden = selectedPack;
    setup.style.cssText = 'min-inline-size:0;padding:12px;';
    add(setup, 'legend', tr('Педагогке', 'Педагогу'));
    add(setup, 'p', tr('Үш танымал әншінің дауысы анық естілетін, 1–30 секундтық рұқсат етілген үзінділерді таңдап, есімдерін жазыңыз. Файлдар тек осы бетте қолданылады.', 'Выберите разрешённые фрагменты длиной 1–30 секунд, где отчётливо слышны три известных певца, и укажите их имена. Файлы используются только на этой странице.'));
    const inputs = Array.from({ length: 3 }, (_, index) => {
      const row = add(setup, 'p');
      const nameLabel = add(row, 'label', tr('Әншінің есімі', 'Имя певца') + ' ' + (index + 1));
      const name = add(nameLabel, 'input');
      name.type = 'text'; name.maxLength = 80;
      name.style.cssText = 'display:block;max-width:100%;min-height:44px;color:#111;background:#fff;';
      const audioLabel = add(row, 'label', tr('Дыбыс файлы', 'Аудиозапись') + ' ' + (index + 1));
      const audio = add(audioLabel, 'input');
      audio.type = 'file'; audio.accept = 'audio/*';
      audio.style.cssText = 'display:block;max-width:100%;min-height:44px;';
      return { name, audio };
    });
    const references = add(setup, 'details');
    add(references, 'summary', tr('Ұсынылған орындаушылар', 'Рекомендованные исполнители'));
    add(references, 'p', tr('Сілтемелер тек танысуға арналған. Ойынға пайдалануға рұқсат етілген аудиофайлдарды таңдаңыз.',
      'Ссылки даны для ознакомления. Для игры выберите аудиофайлы, на использование которых у вас есть разрешение.'));
    const referencesList = add(references, 'ul');
    for (const item of suggested) {
      const link = add(add(referencesList, 'li'), 'a', tr(item.kk, item.ru) + ' · «' + item.song + '»');
      link.href = item.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    button(references, tr('Осы есімдерді енгізу', 'Подставить эти имена'), () => {
      inputs.forEach(({ name, audio }, index) => {
        if (!audio.files.length && !name.value.trim()) name.value = tr(suggested[index].kk, suggested[index].ru);
      });
    });
    const consent = add(setup, 'label');
    const approved = add(consent, 'input');
    approved.type = 'checkbox';
    consent.append(document.createTextNode(tr(' Жазбаларды сабақта пайдалануға рұқсат бар, есімдер дұрыс.', ' Записи можно использовать на занятии, имена указаны правильно.')));
    const prepareButton = button(setup, tr('Жазбаларды дайындау', 'Подготовить записи'), prepare);
    const panel = add(wrap, 'div'), answers = add(wrap, 'div');
    answers.className = 'singer-voices-orbit';
    answers.hidden = true;
    const feedback = add(wrap, 'p'); feedback.setAttribute('role', 'status');
    const actions = add(wrap, 'div');
    ui = { setup, inputs, approved, prepare: prepareButton, panel, answers, feedback, actions };
  }
  new MutationObserver(() => {
    const visible = root.classList.contains('active');
    if (visible === active) return;
    active = visible;
    if (active) setPack(true); else cleanup();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('profile-language-change', () => {
    if (!active || displayedLanguage === (ru() ? 'ru' : 'kk')) return;
    const hasBank = bank.length > 0;
    const showPreview = previewMode;
    if (selectedPack) for (const clip of bank) clip.name = tr(clip.item.kk, clip.item.ru);
    revision++;
    pending = false;
    stop();
    present();
    if (hasBank) {
      ui.setup.hidden = true;
      if (showPreview) preview(); else question();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!active || !document.hidden || !player) return;
    stop();
    heard = false;
    update();
    announce('Жазбаны қайта тыңдаңыз.', 'Прослушайте запись заново.');
  });
  window.addEventListener('pagehide', () => { active = false; cleanup(); });
  window.addEventListener('pageshow', event => {
    if (event.persisted && root.classList.contains('active')) { active = true; setPack(true); }
  });
})();
