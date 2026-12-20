export function StatusTag({
  children,
  variant = 'neutral',
  size = 'sm',
  dot = false,
  solid = false,
  icon: Icon,
  className = '',
}) {
  return (
    <span
      className={`status-tag ${variant} ${size === 'md' ? 'md' : ''} ${solid ? 'solid' : ''} ${className}`.trim()}
    >
      {dot ? <span className="status-tag-dot" aria-hidden="true" /> : null}
      {Icon ? <Icon size={12} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
