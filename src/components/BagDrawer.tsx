import { sitePath } from '../sitePath';

import { useEffect, useRef } from 'react';

interface BagDrawerProps {
  open: boolean;
  inBag: boolean;
  onClose: () => void;
  onToggleBag: () => void;
}

export function BagDrawer({ open, inBag, onClose, onToggleBag }: BagDrawerProps) {
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = drawer.current;
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={drawer} className="bag-drawer" aria-labelledby="bag-title" data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <article className="bag-drawer-body">
        <div className="bag-drawer-title">
          <h2 id="bag-title">Bag / {inBag ? '01' : '00'}</h2>
          <button type="button" onClick={onClose} autoFocus>Close ×</button>
        </div>
        {inBag ? (
          <>
            <div className="bag-line">
              <img src={sitePath('/images/object-001/orbit/frame-000.webp')} alt="" width={800} height={525} loading="lazy" />
              <div><a href={sitePath('/objects/object-001')}>Object 001</a><p>Portable speaker concept</p></div>
            </div>
            <div className="site-actions">
              <a className="site-button" href={sitePath('/bag')}>View bag</a>
              <button type="button" className="site-button site-button-outline" onClick={onToggleBag}>Remove</button>
            </div>
          </>
        ) : (
          <><p>Your bag is empty.</p><a className="site-button" href={sitePath('/objects')}>Browse objects</a></>
        )}
      </article>
    </dialog>
  );
}
