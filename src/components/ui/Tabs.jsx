export function Tabs({ items, active, onChange, variant = 'underline', className = '' }) {
  const containerClass = variant === 'pill' ? 'tabs-pill' : 'tabs-underline';
  return (
    <div className={`${containerClass} ${className}`.trim()} role="tablist">
      {items.map((item) => {
        const isActive = active === item.value;
        const Icon = item.icon;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.value)}
            className={`tab-btn ${isActive ? 'active' : ''}`.trim()}
          >
            {Icon ? <Icon size={14} aria-hidden="true" /> : null}
            <span>{item.label}</span>
            {typeof item.count === 'number' ? <span className="tab-count">{item.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
