import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Drawer({ open, onClose, title, subtitle, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="overlay-backdrop" onClick={onClose} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <h3 className="modal-title truncate">{title}</h3>
            {subtitle ? <div className="text-xs text-tertiary" style={{ marginTop: 2 }}>{subtitle}</div> : null}
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 30, height: 30, flexShrink: 0 }}
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={15} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </aside>
    </>
  );
}
