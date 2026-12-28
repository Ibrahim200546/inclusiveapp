import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { errorDialog, rewardDialog } from '../rewards/runtime';
import { getPracticeLocale, subscribeToPracticeLocale } from '../runtime/bridge';

/** A native modal with one button: the browser keeps the rest of the page inert. */
function NoticeDialog({ id, open, titleId, title, action, close, children }: {
  id: string; open: boolean; titleId: string; title: string; action: string; close(): void; children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null), button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) {
      if (typeof element.showModal === 'function') element.showModal(); else element.setAttribute('open', '');
      button.current?.focus({ preventScroll: true });
    } else if (!open && element.open) {
      if (typeof element.close === 'function') element.close(); else element.removeAttribute('open');
    }
  }, [open]);
  return <dialog ref={dialog} id={id} className={`modal notice-dialog${open ? ' active' : ''}`} aria-labelledby={titleId}
    data-react-owned="true" data-i18n-managed="true"
    onCancel={event => { event.preventDefault(); close(); }}
    onKeyDown={event => { if (event.key === 'Tab') { event.preventDefault(); button.current?.focus({ preventScroll: true }); } }}>
    <div className="modal-content"><h2 id={titleId}>{title}</h2>{children}
      <button ref={button} type="button" className="btn btn-success" onClick={close}>{action}</button></div>
  </dialog>;
}

export function PracticeNotices() {
  const reward = useSyncExternalStore(rewardDialog.subscribe, rewardDialog.getSnapshot);
  const error = useSyncExternalStore(errorDialog.subscribe, errorDialog.getSnapshot);
  const locale = useSyncExternalStore(subscribeToPracticeLocale, getPracticeLocale);
  const t = (kk: string, ru: string) => locale === 'ru' ? ru : kk;
  const wasError = useRef(false);
  useLayoutEffect(() => {
    // The dialog closes in its own effect first; only then may focus return to the exercise.
    if (wasError.current && !error.open && error.returnTo)
      document.querySelector<HTMLElement>(`.screen.active ${error.returnTo}:not(:disabled)`)?.focus({ preventScroll: true });
    wasError.current = error.open;
  }, [error]);
  return <>
    <NoticeDialog id="rewardModal" titleId="rewardTitle" open={reward} title={t('Жарайсың!', 'Молодец!')}
      action={t('Жалғастыру', 'Продолжить')} close={() => rewardDialog.close()}>
      <div className="emoji" aria-hidden="true">⭐</div><p>{t('Сен тапсырманы сәтті орындадың!', 'Ты успешно выполнил задание!')}</p>
    </NoticeDialog>
    <NoticeDialog id="errorModal" titleId="errorTitle" open={error.open} title={t('Қате', 'Ошибка')}
      action={t('Қайталап көр', 'Попробовать ещё')} close={errorDialog.close}><p>{t('Тағы бір рет ойланып көр.', 'Подумай ещё раз.')}</p></NoticeDialog>
  </>;
}
