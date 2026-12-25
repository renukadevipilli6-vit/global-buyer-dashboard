import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  open,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="gb-modal-backdrop" role="dialog" aria-modal="true">
      <div className="gb-modal-dialog gb-modal-sm">
        <div className="gb-modal-header">
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-3"
              style={{
                width: 36,
                height: 36,
                backgroundColor: confirmVariant === 'danger' ? '#fef2f2' : '#fffbeb',
                color: confirmVariant === 'danger' ? '#dc2626' : '#d97706',
              }}
            >
              <AlertTriangle size={18} />
            </div>
            <h6 className="fw-bold mb-0">{title}</h6>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light gb-icon-btn"
            onClick={onCancel}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>
        <div className="gb-modal-body">
          <p className="mb-0 text-secondary">{message}</p>
        </div>
        <div className="gb-modal-footer">
          <button type="button" className="btn btn-sm btn-light border" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn-sm btn-${confirmVariant}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
