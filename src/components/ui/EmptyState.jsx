import { Inbox } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing to display',
  description = 'Try adjusting your filters or creating a new record.',
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  compact = false,
}) {
  return (
    <div className={`empty-state ${compact ? 'compact' : ''}`.trim()}>
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
      <div className="empty-state-title">{title}</div>
      {description ? <p className="empty-state-desc">{description}</p> : null}
      {actionLabel || secondaryActionLabel ? (
        <div className="flex items-center gap-2 flex-wrap" style={{ marginTop: 4 }}>
          {actionLabel ? (
            <Button variant="primary" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : null}
          {secondaryActionLabel ? (
            <Button variant="secondary" size="sm" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function SkeletonRows({ count = 4 }) {
  return (
    <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-3">
          <div className="skeleton" style={{ width: 32, height: 32, borderRadius: '50%', flexShrink: 0 }} />
          <div className="flex-1 flex-col gap-2">
            <div className="skeleton" style={{ height: 12, width: idx % 2 === 0 ? '58%' : '44%' }} />
            <div className="skeleton" style={{ height: 10, width: idx % 2 === 0 ? '34%' : '62%' }} />
          </div>
          <div className="skeleton" style={{ width: 70, height: 22, borderRadius: 999 }} />
        </div>
      ))}
    </div>
  );
}
