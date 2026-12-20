import { Info, CheckCircle2, AlertTriangle, AlertCircle, X } from 'lucide-react';

const ICON_MAP = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export function Alert({
  variant = 'info',
  title,
  children,
  action,
  dismissible = false,
  onDismiss,
  className = '',
}) {
  const Icon = ICON_MAP[variant] || Info;
  return (
    <div className={`alert ${variant} ${className}`.trim()} role="alert">
      <Icon size={17} className="alert-icon" aria-hidden="true" />
      <div className="alert-content">
        {title ? <div className="alert-title">{title}</div> : null}
        {children ? <div className="alert-desc">{children}</div> : null}
      </div>
      {action || dismissible ? (
        <div className="alert-actions">
          {action}
          {dismissible ? (
            <button
              type="button"
              onClick={onDismiss}
              className="alert-close"
              aria-label="Dismiss alert"
            >
              <X size={15} />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
