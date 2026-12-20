export function Card({
  children,
  variant = 'default',
  hoverable = false,
  clickable = false,
  onClick,
  className = '',
  style,
}) {
  const variantClass = variant !== 'default' ? variant : '';
  return (
    <div
      onClick={onClick}
      style={style}
      className={`card ${variantClass} ${hoverable ? 'hoverable' : ''} ${
        clickable || onClick ? 'clickable' : ''
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`card-header ${className}`.trim()}>
      <div style={{ minWidth: 0 }}>
        <div className="card-title">{title}</div>
        {subtitle ? <div className="card-subtitle">{subtitle}</div> : null}
      </div>
      {action ? <div className="flex items-center gap-2 shrink-0">{action}</div> : null}
    </div>
  );
}

export function CardBody({ children, flush = false, compact = false, className = '', style }) {
  return (
    <div
      style={style}
      className={`card-body ${flush ? 'flush' : ''} ${compact ? 'compact' : ''} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return <div className={`card-footer ${className}`.trim()}>{children}</div>;
}

export function KpiCard({
  label,
  value,
  meta,
  icon: Icon,
  tone = 'neutral',
  onClick,
}) {
  return (
    <Card hoverable clickable={Boolean(onClick)} onClick={onClick}>
      <div className="kpi-card">
        <div className="kpi-top">
          <span className="kpi-label">{label}</span>
          {Icon ? (
            <span className={`kpi-icon ${tone === 'accent' ? 'accent' : ''}`.trim()} aria-hidden="true">
              <Icon size={14} strokeWidth={1.75} />
            </span>
          ) : null}
        </div>
        <div className="kpi-value">{value}</div>
        {meta ? <div className="kpi-meta">{meta}</div> : null}
      </div>
    </Card>
  );
}
