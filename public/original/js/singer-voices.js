/* Local, teacher-curated singer voice recognition; no accounts, upload or voice cloning. */
(() => {
  'use strict';
  const root = document.getElementById('g3SingerVoices');
  if (!root) return;
  const ru = () => window.getProfileLang?.() === 'ru';
  const tr = (kk, russian) => ru() ? russian : kk;
  // These are listening references, not copies licensed for redistribution.
  const suggested = [
    { kk: 'Қайрат Нұртас', ru: 'Кайрат Нуртас', song: 'Ауырмайды жүрек', sample: 'take-a', photo: 'kairat-nurtas', url: 'https://www.youtube.com/watch?v=OKYZAambb88' },
    { kk: 'Димаш Құдайберген', ru: 'Димаш Кудайберген', song: 'Дайдидау', sample: 'take-b', photo: 'dimash', url: 'https://www.youtube.com/watch?v=BTXIxXPee3U' },
    { kk: 'Роза Рымбаева', ru: 'Роза Рымбаева', song: 'Әлия', sample: 'take-c', photo: 'roza-rymbaeva', url: 'https://qazaqstan.tv/ru/videos/220833' },
  ];
  const SVG = 'http://www.w3.org/2000/svg';
  const icons = {
    play: 'M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z',
    headphones: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h2.5a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 6.5 20H5a1 1 0 0 1-1-1v-5zm16 0h-2.5a1.5 1.5 0 0 0-1.5 1.5v3a1.5 1.5 0 0 0 1.5 1.5H19a1 1 0 0 0 1-1v-5z',
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    check: 'm5 12.5 4.5 4.5L19 7.5',
    rays: 'M15 6 8 2.5M17 12H7M15 18l-7 3.5',
  };
  const shuffle = items => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  let player, timer, paths = [], bank = [], order = [], round = 0, heard = false, correct = false;
  let active = false, selectedPack = false, revision = 0, selected = null;
  let ui, displayedLanguage, pending = false;

  function add(parent, tag, text = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function icon(parent, name, className = '') {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    if (className) svg.setAttribute('class', className);
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    parent.append(svg);
    return svg;
  }
  function button(parent, label, action, className = 'btn btn-secondary') {
    const control = add(parent, 'button', label);
    control.className = className;
    control.type = 'button';
    control.addEventListener('click', action);
    return control;
  }
  function announce(kk, russian) { ui.feedback.textContent = tr(kk, russian); }
  const clock = seconds => {
    const value = Math.max(0, Math.round(seconds || 0));
    return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
  };
  function setProgress(fraction, seconds) {
    if (!ui.wave) return;
    const lit = Math.round(fraction * ui.bars.length);
    ui.bars.forEach((bar, index) => bar.classList.toggle('is-played', index < lit));
    if (seconds !== undefined) ui.time.textContent = clock(seconds);
  }
  function stop() {
    clearTimeout(timer);
    ui?.player?.classList.remove('is-playing');
    if (!player) return;
    const current = player;
    player = null;
    current.onended = current.onerror = current.onpause = current.ontimeupdate = current.onloadedmetadata = null;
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
      photo: new URL('images/singers/' + item.photo + '.webp', document.baseURI).href,
    })) : [];
    present();
    if (usePack) start();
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
      start();
      ui.listen?.focus();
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
    for (const control of ui.answers.querySelectorAll('.singer-voices-choice')) {
      control.disabled = !heard || correct;
      control.setAttribute('aria-pressed', String(control === selected));
      control.classList.toggle('is-selected', control === selected);
    }
    if (ui.listen) ui.listen.disabled = correct;
    if (ui.submit) ui.submit.disabled = !heard || correct || !selected;
  }
  function play(clip) {
    if (!active || document.hidden) return;
    stop();
    heard = false;
    selected = null;
    update();
    setProgress(0);
    announce('Жазбаны тыңдаңыз.', 'Послушайте запись.');
    const current = new Audio();
    player = current;
    ui.player.classList.add('is-playing');
    function failed() {
      if (player !== current) return;
      stop();
      heard = false;
      update();
      setProgress(0);
      announce('Дыбыс ойналмады. Қайта тыңдап көріңіз.', 'Не удалось воспроизвести звук. Попробуйте ещё раз.');
    }
    current.onloadedmetadata = () => {
      if (player === current && Number.isFinite(current.duration)) clip.duration = current.duration;
    };
    current.ontimeupdate = () => {
      if (player !== current || !(current.duration > 0)) return;
      setProgress(current.currentTime / current.duration, current.currentTime);
    };
    current.onended = () => {
      if (player !== current) return;
      stop();
      if (!active || document.hidden || !root.classList.contains('active')) return;
      heard = true;
      setProgress(1, clip.duration);
      update();
      announce('Кім ән айтты? Әншіні таңдаңыз.', 'Кто пел? Выберите исполнителя.');
    };
    current.onerror = failed;
    current.onpause = () => { if (!current.ended) failed(); };
    current.src = clip.src;
    timer = setTimeout(failed, 36000);
    try { Promise.resolve(current.play()).catch(failed); } catch (_) { failed(); }
  }
  function start() {
    order = shuffle(bank);
    round = 0;
    question();
  }
  function waveform(parent, seed) {
    const wave = add(parent, 'div');
    wave.className = 'singer-voices-wave';
    wave.setAttribute('aria-hidden', 'true');
    let state = 0;
    for (const char of seed) state = (state * 31 + char.codePointAt(0)) >>> 0;
    const bars = Array.from({ length: 44 }, (_, index) => {
      state = (state * 1103515245 + 12345) >>> 0;
      const envelope = .45 + .55 * Math.abs(Math.sin(index / 5.5));
      const bar = add(wave, 'span');
      bar.style.setProperty('--h', Math.round(18 + 82 * envelope * ((state >>> 16) % 100) / 100) + '%');
      bar.style.setProperty('--i', String(index % 7));
      return bar;
    });
    return { wave, bars };
  }
  function choice(parent, clip, target, index) {
    const card = button(parent, '', () => {
      if (!heard || correct || !root.classList.contains('active')) return;
      selected = card;
      ui.feedback.textContent = '';
      update();
    }, 'singer-voices-choice');
    card.setAttribute('data-no-ru-voiceover', '');
    card.dataset.position = String(index);
    card.clip = clip;
    const frame = add(card, 'span');
    frame.className = 'singer-voices-portrait';
    frame.setAttribute('aria-hidden', 'true');
    if (clip.photo) {
      const image = add(frame, 'img');
      image.src = clip.photo;
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('error', () => { image.remove(); frame.textContent = clip.name.charAt(0); }, { once: true });
    } else {
      frame.textContent = clip.name.charAt(0);
    }
    add(card, 'span', clip.name).className = 'singer-voices-name';
    const mark = add(card, 'span');
    mark.className = 'singer-voices-mark';
    icon(mark, 'check');
    return card;
  }
  function submit() {
    const target = order[round];
    if (!heard || correct || !selected || !root.classList.contains('active')) return;
    ui.feedback.textContent = '';
    if (selected.clip !== target) {
      selected.classList.add('is-wrong');
      setTimeout(card => card.classList.remove('is-wrong'), 600, selected);
      selected = null;
      heard = false;
      update();
      setProgress(0, target.duration);
      if (!window.showWrongAnswer?.(ui.listen)) {
        announce('Қате', 'Ошибка');
        ui.listen.focus();
      } else {
        announce('Жазбаны қайта тыңдаңыз.', 'Прослушайте запись ещё раз.');
      }
      return;
    }
    correct = true;
    selected.classList.add('singer-voices-correct');
    update();
    announce('Дұрыс!', 'Верно!');
    if (typeof window.showReward === 'function') window.showReward(advanceRound);
    else setTimeout(advanceRound, 1200);
  }
  function question() {
    stop();
    heard = correct = false;
    selected = null;
    ui.stage.replaceChildren();
    ui.answers = ui.stage;
    ui.listen = ui.submit = ui.wave = ui.player = null;
    ui.bars = [];
    if (round === order.length) {
      const done = add(ui.stage, 'div');
      done.className = 'singer-voices-done';
      add(done, 'div', '🎉').setAttribute('aria-hidden', 'true');
      add(done, 'h2', tr('Аяқталды: 3 / 3', 'Завершено: 3 / 3'));
      announce('Барлық дауысты таптыңыз!', 'Вы узнали все голоса!');
      button(done, tr('Қайта бастау', 'Начать заново'), start, 'singer-voices-submit').focus();
      return;
    }
    const target = order[round];

    const progress = add(ui.stage, 'div');
    progress.className = 'singer-voices-progress';
    add(progress, 'span', (round + 1) + ' / ' + order.length);
    const track = add(progress, 'span');
    track.className = 'singer-voices-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', tr('Сұрақ', 'Вопрос'));
    track.setAttribute('aria-valuemin', '1');
    track.setAttribute('aria-valuemax', String(order.length));
    track.setAttribute('aria-valuenow', String(round + 1));
    add(track, 'span').style.width = ((round + 1) / order.length * 100) + '%';

    const playerRow = add(ui.stage, 'div');
    playerRow.className = 'singer-voices-player-row';
    icon(add(playerRow, 'span'), 'rays').parentNode.className = 'singer-voices-rays';
    const playerCard = add(playerRow, 'div');
    playerCard.className = 'singer-voices-player';
    icon(add(playerRow, 'span'), 'rays').parentNode.className = 'singer-voices-rays is-end';
    ui.player = playerCard;
    ui.listen = button(playerCard, '', () => play(target), 'singer-voices-listen');
    ui.listen.setAttribute('aria-label', tr('Тыңдау / қайталау', 'Слушать / повторить'));
    ui.listen.setAttribute('data-no-ru-voiceover', '');
    icon(ui.listen, 'play');
    Object.assign(ui, waveform(playerCard, target.src));
    ui.time = add(playerCard, 'span', target.duration ? clock(target.duration) : '0:10');
    ui.time.className = 'singer-voices-time';

    const cards = add(ui.stage, 'div');
    cards.className = 'singer-voices-cards';
    cards.setAttribute('role', 'group');
    cards.setAttribute('aria-label', tr('Әншілер', 'Исполнители'));
    for (const [index, clip] of shuffle(bank).entries()) choice(cards, clip, target, index);

    ui.submit = button(ui.stage, tr('Жауап беру', 'Ответить'), submit, 'singer-voices-submit');
    icon(ui.submit, 'arrow');
    announce('Алдымен жазбаны толық тыңдаңыз.', 'Сначала прослушайте запись до конца.');
    update();
  }
  function advanceRound() {
    if (!correct) return;
    round++;
    question();
    ui.listen?.focus();
  }
  function present() {
    displayedLanguage = ru() ? 'ru' : 'kk';
    root.replaceChildren();
    const wrap = add(root, 'div');
    wrap.className = 'singer-voices';
    const header = add(wrap, 'header');
    header.className = 'singer-voices-header';
    button(header, tr('← Артқа', '← Назад'), () => window.showScreen('grade3Menu'), 'btn btn-secondary singer-voices-back');
    const title = add(header, 'h1');
    add(title, 'span', '🎵').setAttribute('aria-hidden', 'true');
    title.append(document.createTextNode(' ' + tr('Әншілердің дауысы', 'Голоса певцов')));
    const hint = add(wrap, 'p');
    hint.className = 'singer-voices-hint';
    icon(hint, 'headphones');
    add(hint, 'span', tr('Берілген дауысты тыңдап, кім ән айтатынын анықтаңыз', 'Прослушайте голос и определите, кто поёт'));

    const stage = add(wrap, 'div');
    stage.className = 'singer-voices-stage';
    const feedback = add(wrap, 'p');
    feedback.className = 'singer-voices-feedback';
    feedback.setAttribute('role', 'status');

    const teacher = add(wrap, 'div');
    teacher.className = 'singer-voices-teacher';
    button(teacher, selectedPack ? tr('Педагогке: өз жазбаларын таңдау', 'Педагогу: выбрать свои записи')
      : tr('Дайын жазбаларға оралу', 'Вернуться к готовым записям'), () => setPack(!selectedPack), 'singer-voices-link');
    const setup = add(teacher, 'fieldset');
    setup.hidden = selectedPack;
    add(setup, 'legend', tr('Педагогке', 'Педагогу'));
    add(setup, 'p', tr('Үш танымал әншінің дауысы анық естілетін, 1–30 секундтық рұқсат етілген үзінділерді таңдап, есімдерін жазыңыз. Файлдар тек осы бетте қолданылады.', 'Выберите разрешённые фрагменты длиной 1–30 секунд, где отчётливо слышны три известных певца, и укажите их имена. Файлы используются только на этой странице.'));
    const inputs = Array.from({ length: 3 }, (_, index) => {
      const row = add(setup, 'p');
      const nameLabel = add(row, 'label', tr('Әншінің есімі', 'Имя певца') + ' ' + (index + 1));
      const name = add(nameLabel, 'input');
      name.type = 'text'; name.maxLength = 80;
      const audioLabel = add(row, 'label', tr('Дыбыс файлы', 'Аудиозапись') + ' ' + (index + 1));
      const audio = add(audioLabel, 'input');
      audio.type = 'file'; audio.accept = 'audio/*';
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
    ui = { setup, inputs, approved, prepare: prepareButton, stage, answers: stage, feedback, bars: [] };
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
    if (selectedPack) for (const clip of bank) clip.name = tr(clip.item.kk, clip.item.ru);
    revision++;
    pending = false;
    stop();
    present();
    if (hasBank) {
      ui.setup.hidden = true;
      question();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!active || !document.hidden || !player) return;
    stop();
    heard = false;
    update();
    setProgress(0);
    announce('Жазбаны қайта тыңдаңыз.', 'Прослушайте запись заново.');
  });
  window.addEventListener('pagehide', () => { active = false; cleanup(); });
  window.addEventListener('pageshow', event => {
    if (event.persisted && root.classList.contains('active')) { active = true; setPack(true); }
  });
})();
