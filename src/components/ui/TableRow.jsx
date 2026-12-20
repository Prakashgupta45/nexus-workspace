export function DataTable({ columns, children, className = '' }) {
  return (
    <div className={`table-container ${className}`.trim()}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th
                key={col.key || idx}
                className={col.align ? `align-${col.align}` : ''}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function TableRow({
  children,
  hoverable = true,
  clickable = false,
  selected = false,
  compact = false,
  onClick,
  className = '',
}) {
  return (
    <tr
      onClick={onClick}
      className={`table-row ${hoverable ? 'hoverable' : ''} ${clickable || onClick ? 'clickable' : ''} ${
        selected ? 'selected' : ''
      } ${compact ? 'compact' : ''} ${className}`.trim()}
    >
      {children}
    </tr>
  );
}
