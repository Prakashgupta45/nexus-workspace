import { CheckCircle2, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ICONS = {
  success: { icon: CheckCircle2, color: 'var(--success)' },
  info: { icon: Info, color: 'var(--accent-primary)' },
  warning: { icon: AlertTriangle, color: 'var(--warning)' },
  danger: { icon: AlertCircle, color: 'var(--danger)' },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => {
        const cfg = ICONS[t.type] || ICONS.info;
        const Icon = cfg.icon;
        return (
          <div key={t.id} className={`toast ${t.type}`}>
            <Icon size={16} style={{ color: cfg.color, flexShrink: 0, marginTop: 1 }} />
            <span className="flex-1" style={{ lineHeight: 1.4 }}>{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="toast-close"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
