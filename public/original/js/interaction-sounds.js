/* Shared button and result effects, including standalone practice frames. */
(() => {
  const soundsBase = new URL('../sounds/', document.currentScript.src);
  const controls = 'button, a[href], summary, input:not([type="hidden"]), select, [role="button"], [role="tab"], [onclick], .sb-card, .verb-drop-slot';
  const fallback = new Map();
  function play(kind) {
    let audio = document.getElementById(kind + 'Sound') || fallback.get(kind);
    if (!audio) {
      audio = new Audio(new URL(kind + '.mp3', soundsBase).href);
      audio.id = kind + 'Sound';
      audio.preload = 'auto';
      fallback.set(kind, audio);
    }
    try {
      audio.currentTime = 0;
      audio.play()?.catch(() => {});
    } catch (_) { /* Playback may be unavailable if the browser is muted or locked. */ }
  }
  const forwardedClicks = new WeakSet();
  function forwardClick(control) {
    forwardedClicks.add(control);
    try { control.click(); } finally { forwardedClicks.delete(control); }
  }
  window.CorexInteractionSounds = { play, forwardClick };
  document.addEventListener('click', event => {
    let target = event.target instanceof Element ? event.target : null;
    while (target && target !== document.body && !target.matches(controls) && typeof target.onclick !== 'function') target = target.parentElement;
    if (!target || target === document.body || forwardedClicks.has(target) || target.matches(':disabled') || target.closest('[aria-disabled="true"], [inert]') || !target.getClientRects().length) return;
    play('click');
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) fallback.forEach(audio => audio.pause());
  });
})();
