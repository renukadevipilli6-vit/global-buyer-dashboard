import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FilePenLine, Database, Clock3, Pencil, CheckCircle2 } from 'lucide-react';
import { useBuyers } from '../context/BuyerContext';
import BuyerForm, { buildEmptyBuyerForm } from '../components/BuyerForm';
import DemoBanner from '../components/DemoBanner';
import { VerificationBadge } from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { formatDate } from '../utils/formatters';

export default function ManualResearch() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { buyers, settings, addBuyer, updateBuyer, addToast, setGlobalSearch } = useBuyers();

  const editIdFromQuery = searchParams.get('edit');
  const [localEditId, setLocalEditId] = useState(null);
  const [formResetKey, setFormResetKey] = useState(0);
  const [lastSavedBuyer, setLastSavedBuyer] = useState(null);
  const editingId = editIdFromQuery || localEditId;

  const editingBuyer = useMemo(
    () => (editingId ? buyers.find((b) => b.id === editingId) || null : null),
    [buyers, editingId]
  );

  const initialValues = useMemo(() => {
    if (editingBuyer) return { ...editingBuyer };
    return buildEmptyBuyerForm(settings.defaultCountry);
  }, [editingBuyer, settings.defaultCountry]);

  const recentManualBuyers = useMemo(
    () =>
      buyers
        .filter((b) => b.source === 'Manual')
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
        .slice(0, 6),
    [buyers]
  );

  const clearEditMode = () => {
    setLocalEditId(null);
    if (editIdFromQuery) {
      setSearchParams({});
    }
  };

  const handleSubmit = (formData) => {
    if (editingBuyer) {
      const result = updateBuyer(editingBuyer.id, formData);
      if (result.ok) {
        setLastSavedBuyer({ action: 'updated', companyName: result.buyer.companyName });
        setGlobalSearch('');
        addToast(`Updated "${result.buyer.companyName}" successfully.`, 'success');
        clearEditMode();
        return true;
      }
      addToast(result.message, 'warning');
      return false;
    }

    const result = addBuyer({
      ...formData,
      source: 'Manual',
    });
    if (result.ok) {
      setLastSavedBuyer({ action: 'added', companyName: result.buyer.companyName });
      setGlobalSearch('');
      addToast(`Added "${result.buyer.companyName}" to Buyer Database.`, 'success');
      return true;
    }
    addToast(result.message, 'warning');
    return false;
  };

  return (
    <div>
      <DemoBanner message="Use Manual Research to enter newly researched international buyers or edit existing records. Entries are saved immediately to your browser LocalStorage." />

      <div className="row g-3">
        <div className="col-xl-8">
          <div className="gb-card">
            <div className="gb-card-header">
              <div>
                <h2 className="gb-card-title d-flex align-items-center gap-2">
                  <FilePenLine size={18} className="text-primary" />
                  {editingBuyer ? `Edit Buyer: ${editingBuyer.companyName}` : 'Add New Buyer Record'}
                </h2>
                <p className="gb-card-subtitle">
                  {editingBuyer
                    ? 'Modify the fields below and click Save Changes to update this record.'
                    : 'Fields marked with * are required. Duplicate email or company + country checks are enabled.'}
                </p>
              </div>
              {editingBuyer && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={clearEditMode}
                >
                  Switch to Add Mode
                </button>
              )}
            </div>
            <div className="gb-card-body">
              {lastSavedBuyer && (
                <div
                  className="alert alert-success d-flex flex-wrap align-items-center justify-content-between gap-2 py-2 px-3 small mb-3"
                  role="status"
                >
                  <div className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} className="flex-shrink-0" />
                    <span>
                      <strong>{lastSavedBuyer.companyName}</strong> was {lastSavedBuyer.action} and
                      saved to LocalStorage.
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    onClick={() => navigate('/buyer-database')}
                  >
                    View in Buyer Database
                  </button>
                </div>
              )}

              <BuyerForm
                key={editingBuyer ? editingBuyer.id : `add-buyer-form-${formResetKey}`}
                initialValues={initialValues}
                existingBuyers={buyers}
                editingId={editingBuyer ? editingBuyer.id : null}
                preventDuplicates={settings.preventDuplicates}
                defaultCountry={settings.defaultCountry}
                submitLabel={editingBuyer ? 'Save Changes' : 'Save Buyer'}
                onSubmit={handleSubmit}
                onValidationError={(msg) => addToast(msg, 'warning')}
                onCancel={() => {
                  setLastSavedBuyer(null);
                  if (editingBuyer) {
                    clearEditMode();
                    navigate('/buyer-database');
                  } else {
                    clearEditMode();
                    setFormResetKey((k) => k + 1);
                    addToast('Form cleared.', 'info');
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title d-flex align-items-center gap-2">
                  <Clock3 size={16} className="text-primary" />
                  Recent Manual Entries
                </h3>
                <p className="gb-card-subtitle">Click edit to update any manual record</p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
                onClick={() => navigate('/buyer-database?source=Manual')}
              >
                <Database size={13} /> All
              </button>
            </div>
            <div className="gb-card-body">
              {recentManualBuyers.length === 0 ? (
                <EmptyState
                  icon={FilePenLine}
                  title="No manual entries yet"
                  description="Fill out the form to add your first manually researched buyer."
                />
              ) : (
                <div className="d-flex flex-column gap-2">
                  {recentManualBuyers.map((buyer) => {
                    const isEditingThis = editingBuyer?.id === buyer.id;
                    return (
                      <div
                        key={buyer.id}
                        className={`p-3 rounded-3 border ${
                          isEditingThis ? 'border-primary bg-primary bg-opacity-10' : 'bg-light'
                        }`}
                      >
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                          <div className="gb-min-w-0">
                            <div className="fw-semibold text-dark small text-truncate">
                              {buyer.companyName}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {buyer.country} · {buyer.industry}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-white border gb-icon-btn flex-shrink-0 bg-white"
                            title="Edit buyer"
                            onClick={() => {
                              setLocalEditId(buyer.id);
                              setSearchParams({ edit: buyer.id });
                            }}
                          >
                            <Pencil size={13} />
                          </button>
                        </div>
                        <div className="d-flex align-items-center justify-content-between gap-2 mt-2">
                          <VerificationBadge status={buyer.verificationStatus} />
                          <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {formatDate(buyer.updatedAt || buyer.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
