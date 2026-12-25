export default function StatCard({
  label,
  value,
  meta,
  icon: Icon,
  iconBg = '#eff6ff',
  iconColor = '#2563eb',
  onClick,
}) {
  return (
    <div
      className={`gb-stat-card ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="d-flex align-items-start justify-content-between gap-2">
        <div>
          <div className="gb-stat-label">{label}</div>
          <div className="gb-stat-value">{value}</div>
        </div>
        {Icon && (
          <div
            className="gb-stat-icon"
            style={{ backgroundColor: iconBg, color: iconColor }}
          >
            <Icon size={20} strokeWidth={2.2} />
          </div>
        )}
      </div>
      {meta && <div className="gb-stat-meta">{meta}</div>}
    </div>
  );
}
