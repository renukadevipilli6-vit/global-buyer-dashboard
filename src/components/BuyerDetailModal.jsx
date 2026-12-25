import {
  Building2,
  Globe,
  Mail,
  Phone,
  User,
  Briefcase,
  Calendar,
  FilePenLine,
  Trash2,
  BookmarkPlus,
  Check,
  X,
  ExternalLink,
  Layers,
} from 'lucide-react';
import { SampleDataTag, SourceBadge, VerificationBadge } from './StatusBadge';
import { formatDateTime, sanitizeUrl } from '../utils/formatters';

export default function BuyerDetailModal({
  buyer,
  onClose,
  onEdit,
  onDelete,
  onSave,
  isSaved = false,
  mode = 'database', // 'database' | 'discovery'
}) {
  if (!buyer) return null;

  const safeWebsite = sanitizeUrl(buyer.website);

  return (
    <div
      className="gb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gb-modal-dialog">
        <div className="gb-modal-header">
          <div className="d-flex align-items-start gap-3">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 46, height: 46, backgroundColor: '#eff6ff', color: '#2563eb' }}
            >
              <Building2 size={22} />
            </div>
            <div>
              <h5 className="fw-bold mb-1 text-dark">{buyer.companyName}</h5>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <VerificationBadge status={buyer.verificationStatus} />
                {buyer.source && <SourceBadge source={buyer.source} />}
                {buyer.isSampleData !== false && <SampleDataTag />}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light gb-icon-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={16} />
          </button>
        </div>

        <div className="gb-modal-body">
          {buyer.isSampleData !== false && (
            <div className="alert alert-info py-2 px-3 small mb-3">
              <strong>Sample Record:</strong> This profile is synthetic demonstration data and
              does not represent a real company or verified contact.
            </div>
          )}

          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <div className="p-3 rounded-3 bg-light border h-100">
                <div className="text-muted small fw-semibold mb-1 d-flex align-items-center gap-1">
                  <User size={13} /> Contact Person
                </div>
                <div className="fw-semibold text-dark">{buyer.contactPerson || '—'}</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="p-3 rounded-3 bg-light border h-100">
                <div className="text-muted small fw-semibold mb-1 d-flex align-items-center gap-1">
                  <Globe size={13} /> Country
                </div>
                <div className="fw-semibold text-dark">{buyer.country || '—'}</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="p-3 rounded-3 bg-light border h-100">
                <div className="text-muted small fw-semibold mb-1 d-flex align-items-center gap-1">
                  <Mail size={13} /> Business Email
                </div>
                <div className="fw-medium text-break">{buyer.email || '—'}</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="p-3 rounded-3 bg-light border h-100">
                <div className="text-muted small fw-semibold mb-1 d-flex align-items-center gap-1">
                  <Phone size={13} /> Phone Number
                </div>
                <div className="fw-medium">{buyer.phone || '—'}</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="p-3 rounded-3 bg-light border h-100">
                <div className="text-muted small fw-semibold mb-1 d-flex align-items-center gap-1">
                  <Briefcase size={13} /> Industry
                </div>
                <div className="fw-medium">{buyer.industry || '—'}</div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="p-3 rounded-3 bg-light border h-100">
                <div className="text-muted small fw-semibold mb-1 d-flex align-items-center gap-1">
                  <Layers size={13} /> Type / Engagement
                </div>
                <div className="fw-medium">
                  {[buyer.companyType, buyer.recruitmentType].filter(Boolean).join(' · ') || '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-3">
            <div className="text-muted small fw-semibold mb-1">Company Description</div>
            <p className="mb-0 text-secondary">
              {buyer.companyDescription || 'No company description provided.'}
            </p>
          </div>

          <div className="row g-3 small text-muted border-top pt-3">
            <div className="col-sm-6">
              <span className="fw-semibold text-dark">Website:</span>{' '}
              {safeWebsite ? (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                >
                  {buyer.website}
                  <ExternalLink size={12} />
                </a>
              ) : (
                '—'
              )}
            </div>
            <div className="col-sm-6">
              <span className="fw-semibold text-dark">Research Source:</span>{' '}
              {buyer.sourceDetail || buyer.source || '—'}
            </div>
            {buyer.openRolesEstimate != null && (
              <div className="col-sm-6">
                <span className="fw-semibold text-dark">Est. Open Roles (Sample):</span>{' '}
                {buyer.openRolesEstimate}
              </div>
            )}
            {buyer.createdAt && (
              <div className="col-sm-6 d-flex align-items-center gap-1">
                <Calendar size={13} />
                <span className="fw-semibold text-dark">Added:</span>{' '}
                {formatDateTime(buyer.createdAt)}
              </div>
            )}
          </div>
        </div>

        <div className="gb-modal-footer justify-content-between">
          <div>
            {mode === 'database' && onDelete && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                onClick={() => onDelete(buyer)}
              >
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
          <div className="d-flex gap-2">
            {mode === 'discovery' && onSave && (
              <button
                type="button"
                className={`btn btn-sm ${isSaved ? 'btn-success' : 'btn-primary'} d-inline-flex align-items-center gap-1`}
                disabled={isSaved}
                onClick={() => onSave(buyer)}
              >
                {isSaved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                {isSaved ? 'Saved in Database' : 'Save Buyer'}
              </button>
            )}
            {mode === 'database' && onEdit && (
              <button
                type="button"
                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                onClick={() => onEdit(buyer)}
              >
                <FilePenLine size={14} /> Edit Buyer
              </button>
            )}
            <button type="button" className="btn btn-sm btn-light border" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
