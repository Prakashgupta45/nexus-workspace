export function Avatar({ initials, color = '#4F46E5', size = 'md', title }) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ backgroundColor: `${color}1f`, color, border: `1px solid ${color}38` }}
      title={title}
      aria-hidden={!title}
    >
      {initials}
    </span>
  );
}
