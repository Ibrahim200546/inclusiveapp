(() => {
  const dialog = document.getElementById('errorModal');
  if (!dialog) return;

  const title = dialog.querySelector('h2');
  const continueButton = dialog.querySelector('button');
  let focusAfterClose;
  dialog.addEventListener('close', () => {
    if (focusAfterClose?.closest('.screen.active') && !focusAfterClose.disabled) {
      focusAfterClose.focus();
    }
    focusAfterClose = null;
  });

  window.showWrongAnswer = (returnControl) => {
    if (dialog.open) return true;
    window.playError?.();
    if (typeof dialog.showModal !== 'function') return false;
    const russian = window.getProfileLang?.() === 'ru';
    title.textContent = russian ? 'Ошибка' : 'Қате';
    continueButton.textContent = russian ? 'Продолжить' : 'Жалғастыру';
    focusAfterClose = returnControl;
    dialog.showModal();
    return true;
  };
})();
