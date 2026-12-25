export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="text-center py-5 px-3">
      {Icon && (
        <div
          className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle"
          style={{ width: 54, height: 54, backgroundColor: '#f1f5f9', color: '#64748b' }}
        >
          <Icon size={24} />
        </div>
      )}
      <h6 className="fw-bold text-dark mb-1">{title}</h6>
      {description && (
        <p className="text-muted small mx-auto mb-3" style={{ maxWidth: 420 }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
