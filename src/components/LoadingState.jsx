export default function LoadingState({ label = 'Loading records...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 px-3">
      <div
        className="spinner-border text-primary mb-3"
        role="status"
        style={{ width: '2.25rem', height: '2.25rem' }}
      >
        <span className="visually-hidden">Loading...</span>
      </div>
      <div className="fw-semibold text-dark small">{label}</div>
      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
        Fetching local sample demonstration data
      </div>
    </div>
  );
}
