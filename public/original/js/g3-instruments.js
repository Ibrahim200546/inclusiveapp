/* Grade 3 «Аспаптар»: the shared instrument bank shown in the «Әншілердің дауысы» layout.
   Rendered inside #g0Task3 only for grade 3; other grades keep the orbit exercise. */
(() => {
  'use strict';
  const sounds = window.CorexGradeSounds, learning = window.CorexLearning;
  if (!sounds || !learning) return;
  const ru = () => window.getProfileLang?.() === 'ru';
  const tr = (kk, russian) => ru() ? russian : kk;
  const SVG = 'http://www.w3.org/2000/svg';
  const icons = {
    play: 'M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z',
    headphones: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h2.5a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 6.5 20H5a1 1 0 0 1-1-1v-5zm16 0h-2.5a1.5 1.5 0 0 0-1.5 1.5v3a1.5 1.5 0 0 0 1.5 1.5H19a1 1 0 0 0 1-1v-5z',
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    check: 'm5 12.5 4.5 4.5L19 7.5',
    rays: 'M15 6 8 2.5M17 12H7M15 18l-7 3.5',
  };
  let root = null, view = null, ui = null, profile, session, choices = null;
  let player = null, timer, heard = false, selected = null, saved = false, language;

  const add = (parent, tag, text = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  };
  function icon(parent, name) {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', icons[name]);
    svg.append(path);
    parent.append(svg);
    return svg;
  }
  function button(parent, label, action, className) {
    const control = add(parent, 'button', label);
    control.type = 'button';
    control.className = className;
    control.addEventListener('click', action);
    return control;
  }
  const announce = (kk, russian) => { if (ui) ui.feedback.textContent = tr(kk, russian); };
  const clock = seconds => {
    const value = Math.max(0, Math.round(seconds || 0));
    return Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0');
  };
  const visible = () => Boolean(root?.classList.contains('active')) && !document.hidden;

  function setProgress(fraction, seconds) {
    if (!ui?.bars.length) return;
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
    current.onended = current.onerror = current.onpause = current.ontimeupdate = null;
    current.pause();
    current.removeAttribute('src');
    current.load();
  }
  function update() {
    if (!ui) return;
    const answered = Boolean(session?.state.answered);
    for (const card of ui.cards) {
      card.disabled = !heard || answered;
      card.setAttribute('aria-pressed', String(card === selected));
      card.classList.toggle('is-selected', card === selected);
    }
    if (ui.listen) ui.listen.disabled = answered;
    if (ui.submit) ui.submit.disabled = !heard || answered || !selected;
  }
  function play() {
    const item = session?.current;
    if (!item || !visible()) return;
    stop();
    heard = false;
    selected = null;
    update();
    setProgress(0);
    announce('Тыңдаңыз…', 'Слушайте…');
    const candidate = new Audio(item.audio);
    const current = window.trackAudio?.(candidate) || candidate;
    player = current;
    ui.player.classList.add('is-playing');
    const failed = () => {
      if (player !== current) return;
      stop();
      heard = false;
      update();
      setProgress(0);
      announce('Дыбыс жүктелмеді. Қайта тыңдап көріңіз.', 'Звук не загрузился. Попробуйте послушать ещё раз.');
    };
    current.ontimeupdate = () => {
      if (player !== current || !(current.duration > 0)) return;
      setProgress(current.currentTime / current.duration, current.currentTime);
    };
    current.onended = () => {
      if (player !== current) return;
      const duration = current.duration;
      stop();
      if (!visible()) return;
      item.duration = duration;
      heard = true;
      session.markHeard();
      setProgress(1, duration);
      update();
      announce('Қай аспап ойнады? Таңдап, «Жауап беру» батырмасын басыңыз.', 'Какой инструмент звучал? Выберите и нажмите «Ответить».');
    };
    current.onerror = failed;
    current.onpause = () => { if (!current.ended) failed(); };
    timer = setTimeout(failed, 60000);
    try { Promise.resolve(current.play()).catch(failed); } catch (_) { failed(); }
  }
  function submit() {
    if (!heard || !selected || session.state.answered || !visible()) return;
    const card = selected;
    const verdict = session.answer(card.dataset.answer);
    if (!verdict.accepted) return;
    ui.feedback.textContent = '';
    if (!verdict.correct) {
      card.classList.add('is-wrong');
      setTimeout(() => card.classList.remove('is-wrong'), 600);
      // Another attempt starts from a fresh listen, as in «Әншілердің дауысы».
      selected = null;
      heard = false;
      update();
      setProgress(0, session.current.duration);
      if (window.showWrongAnswer?.(ui.listen)) announce('Дыбысты қайта тыңдаңыз.', 'Прослушайте звук ещё раз.');
      else { announce('Қате', 'Ошибка'); ui.listen.focus(); }
      return;
    }
    card.classList.add('singer-voices-correct');
    const state = session.state;
    window.CorexGrades?.recordRecognition?.(profile.category + ':' + profile.stage,
      { stage: profile.stage, completed: state.results.length, results: state.results, attempts: state.attempts });
    update();
    announce('Дұрыс!', 'Верно!');
    if (typeof window.showReward === 'function') window.showReward(advance);
    else setTimeout(advance, 1200);
  }
  function advance() {
    if (!view || !session?.next()) return;
    choices = null;
    question();
    if (session.current) play();
    (ui.listen || ui.restart)?.focus({ preventScroll: true });
  }
  function waveform(parent, seed) {
    const wave = add(parent, 'div');
    wave.className = 'singer-voices-wave';
    wave.setAttribute('aria-hidden', 'true');
    let value = 0;
    for (const char of seed) value = (value * 31 + char.codePointAt(0)) >>> 0;
    const bars = Array.from({ length: 44 }, (_, index) => {
      value = (value * 1103515245 + 12345) >>> 0;
      const envelope = .45 + .55 * Math.abs(Math.sin(index / 5.5));
      const bar = add(wave, 'span');
      bar.style.setProperty('--h', Math.round(18 + 82 * envelope * ((value >>> 16) % 100) / 100) + '%');
      bar.style.setProperty('--i', String(index % 7));
      return bar;
    });
    return bars;
  }
  function card(parent, item, index) {
    const label = tr(item.kk, item.ru);
    const control = button(parent, '', () => {
      if (!heard || session.state.answered || !visible()) return;
      selected = control;
      ui.feedback.textContent = '';
      update();
    }, 'singer-voices-choice');
    control.dataset.answer = item.id;
    control.dataset.position = String(index);
    control.setAttribute('aria-label', label);
    control.setAttribute('data-no-ru-voiceover', '');
    const frame = add(control, 'span');
    frame.className = 'singer-voices-portrait is-illustration';
    frame.setAttribute('aria-hidden', 'true');
    const image = add(frame, 'img');
    image.src = 'images/instruments/' + item.id + '.svg';
    image.alt = '';
    image.decoding = 'async';
    image.draggable = false;
    image.addEventListener('error', () => { image.remove(); frame.textContent = item.icon; }, { once: true });
    add(control, 'span', label).className = 'singer-voices-name';
    const mark = add(control, 'span');
    mark.className = 'singer-voices-mark';
    icon(mark, 'check');
    return control;
  }
  function progress(parent, current, total) {
    const bar = add(parent, 'div');
    bar.className = 'singer-voices-progress';
    add(bar, 'span', current + ' / ' + total);
    const track = add(bar, 'span');
    track.className = 'singer-voices-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', tr('Сұрақ', 'Вопрос'));
    track.setAttribute('aria-valuemin', '1');
    track.setAttribute('aria-valuemax', String(total));
    track.setAttribute('aria-valuenow', String(current));
    add(track, 'span').style.width = (current / total * 100) + '%';
  }
  function restart() {
    stop();
    session.restart();
    choices = null;
    saved = false;
    question();
    play();
    ui.listen?.focus({ preventScroll: true });
  }
  function question() {
    stop();
    heard = false;
    selected = null;
    const stage = ui.stage;
    stage.replaceChildren();
    Object.assign(ui, { cards: [], bars: [], listen: null, submit: null, player: null, time: null, restart: null });
    const state = session.state;
    if (state.complete) {
      const done = add(stage, 'div');
      done.className = 'singer-voices-done';
      add(done, 'div', '🎉').setAttribute('aria-hidden', 'true');
      add(done, 'h2', tr('Аяқталды: ', 'Завершено: ') + state.total + ' / ' + state.total);
      const summary = add(done, 'p', tr('Әрекет саны: ', 'Попыток: ') + state.attempts);
      summary.className = 'g3-instruments-summary';
      if (!saved) {
        saved = true;
        const persisted = window.CorexGrades?.recordRecognition?.(profile.category + ':' + profile.stage,
          { stage: profile.stage, completed: state.total, attempts: state.attempts, results: state.results });
        if (persisted === false) summary.textContent += tr('. Нәтиже осы экранда ғана көрсетіледі.', '. Результат доступен только на этом экране.');
      }
      announce('Барлық аспапты таптыңыз!', 'Вы узнали все инструменты!');
      ui.restart = button(done, tr('Қайта бастау', 'Начать заново'), restart, 'singer-voices-submit');
      return;
    }
    const target = session.current;
    choices ||= sounds.options(profile.items, target, sounds.choiceCount(profile));
    progress(stage, state.index + 1, state.total);

    const row = add(stage, 'div');
    row.className = 'singer-voices-player-row';
    icon(add(row, 'span'), 'rays').parentNode.className = 'singer-voices-rays';
    ui.player = add(row, 'div');
    ui.player.className = 'singer-voices-player';
    icon(add(row, 'span'), 'rays').parentNode.className = 'singer-voices-rays is-end';
    ui.listen = button(ui.player, '', play, 'singer-voices-listen');
    ui.listen.setAttribute('aria-label', tr('Тыңдау / қайталау', 'Слушать / повторить'));
    ui.listen.setAttribute('data-no-ru-voiceover', '');
    icon(ui.listen, 'play');
    ui.bars = waveform(ui.player, target.audio);
    ui.time = add(ui.player, 'span', target.duration ? clock(target.duration) : '0:00');
    ui.time.className = 'singer-voices-time';

    const cards = add(stage, 'div');
    cards.className = 'singer-voices-cards';
    cards.setAttribute('role', 'group');
    cards.setAttribute('aria-label', tr('Аспаптар', 'Инструменты'));
    ui.cards = choices.map((item, index) => card(cards, item, index));

    ui.submit = button(stage, tr('Жауап беру', 'Ответить'), submit, 'singer-voices-submit');
    icon(ui.submit, 'arrow');
    announce('Алдымен дыбысты толық тыңдаңыз.', 'Сначала прослушайте звук до конца.');
    update();
  }
  function present() {
    language = ru() ? 'ru' : 'kk';
    view?.remove();
    view = document.createElement('div');
    view.className = 'singer-voices g3-instruments';
    const header = add(view, 'header');
    header.className = 'singer-voices-header';
    // grade0SoundsMenu is the source screen the catalog listens for to return to «Тыңдау».
    button(header, tr('← Артқа', '← Назад'), () => window.showScreen('grade0SoundsMenu'), 'btn btn-secondary singer-voices-back');
    const title = add(header, 'h1');
    add(title, 'span', '🎼').setAttribute('aria-hidden', 'true');
    title.append(document.createTextNode(' ' + tr(...sounds.categories.instruments.labels)));
    const hint = add(view, 'p');
    hint.className = 'singer-voices-hint';
    icon(hint, 'headphones');
    add(hint, 'span', tr('Дыбысты тыңдап, қай аспап ойнағанын анықтаңыз', 'Прослушайте звук и определите, какой инструмент играет'));
    const stage = add(view, 'div');
    stage.className = 'singer-voices-stage';
    const feedback = add(view, 'p');
    feedback.className = 'singer-voices-feedback';
    feedback.setAttribute('role', 'status');
    root.append(view);
    ui = { stage, feedback, cards: [], bars: [] };
  }
  function unmount() {
    stop();
    view?.remove();
    view = ui = null;
    session = choices = selected = null;
    root?.classList.remove('g3-instruments-host');
  }
  function start(screen) {
    unmount();
    root = screen;
    root.classList.add('g3-instruments-host');
    profile = sounds.profile(3, 'instruments');
    session = learning.create(profile.items);
    saved = false;
    present();
    question();
    play();
  }
  const handles = (grade, category) => grade === 3 && category === 'instruments';

  const host = document.getElementById('g0Task3');
  if (host) new MutationObserver(() => { if (view && !host.classList.contains('active')) unmount(); })
    .observe(host, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('profile-language-change', () => {
    if (!view || language === (ru() ? 'ru' : 'kk')) return;
    stop();
    present();
    question();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !player) return;
    stop();
    heard = false;
    update();
    setProgress(0);
    announce('Дыбысты қайта тыңдаңыз.', 'Прослушайте звук заново.');
  });
  window.addEventListener('pagehide', unmount);
  window.CorexG3Instruments = { handles, start, unmount };
})();
