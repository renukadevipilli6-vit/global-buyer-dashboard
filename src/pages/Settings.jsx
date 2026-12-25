import { useRef, useState } from 'react';
import {
  Save,
  RotateCcw,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
  Plug,
  User,
} from 'lucide-react';
import { API_PROVIDERS, COUNTRIES } from '../data/constants';
import { useBuyers } from '../context/BuyerContext';
import { exportJsonBackup } from '../utils/exportUtils';
import ConfirmModal from '../components/ConfirmModal';

export default function Settings() {
  const {
    buyers,
    activities,
    settings,
    updateSettings,
    resetDemoData,
    clearAllBuyers,
    restoreBackupData,
    addToast,
  } = useBuyers();

  const [form, setForm] = useState({ ...settings });
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef(null);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    addToast('Workspace settings saved to LocalStorage.', 'success');
  };

  const handleExportBackup = () => {
    const filename = exportJsonBackup({
      exportedAt: new Date().toISOString(),
      buyers,
      activities,
      settings,
    });
    addToast(`Downloaded backup file: ${filename}`, 'success');
  };

  const handleImportBackup = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = restoreBackupData(parsed);
        if (res.ok) {
          addToast(`Restored ${res.count} buyer record(s) from backup.`, 'success');
          if (parsed.settings) {
            setForm((prev) => ({ ...prev, ...parsed.settings }));
          }
        } else {
          addToast(res.message, 'danger');
        }
      } catch {
        addToast('Could not parse JSON backup file.', 'danger');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="row g-3">
      <div className="col-xl-7">
        <div className="gb-card h-100">
          <div className="gb-card-header">
            <div>
              <h2 className="gb-card-title d-flex align-items-center gap-2">
                <User size={18} className="text-primary" />
                Workspace &amp; Profile Preferences
              </h2>
              <p className="gb-card-subtitle">
                Customize display labels and default behaviors stored locally in your browser
              </p>
            </div>
          </div>

          <form className="gb-card-body" onSubmit={handleSave}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Profile Display Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.profileName}
                  onChange={(e) => setForm({ ...form, profileName: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Role / Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.profileRole}
                  onChange={(e) => setForm({ ...form, profileRole: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Agency / Organization Label</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.agencyName}
                  onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Workspace Contact Email (Demo)</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.workspaceEmail}
                  onChange={(e) => setForm({ ...form, workspaceEmail: e.target.value })}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Default Country (Manual Form)</label>
                <select
                  className="form-select"
                  value={form.defaultCountry}
                  onChange={(e) => setForm({ ...form, defaultCountry: e.target.value })}
                >
                  {COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Default Database Page Size</label>
                <select
                  className="form-select"
                  value={form.pageSize}
                  onChange={(e) => setForm({ ...form, pageSize: Number(e.target.value) })}
                >
                  <option value={5}>5 rows per page</option>
                  <option value={10}>10 rows per page</option>
                  <option value={20}>20 rows per page</option>
                  <option value={50}>50 rows per page</option>
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Preferred Sample API Adapter</label>
                <select
                  className="form-select"
                  value={form.preferredAdapterId}
                  onChange={(e) => setForm({ ...form, preferredAdapterId: e.target.value })}
                >
                  {API_PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <div className="form-check form-switch mb-2">
                  <input
                    id="preventDupSwitch"
                    type="checkbox"
                    className="form-check-input"
                    checked={Boolean(form.preventDuplicates)}
                    onChange={(e) => setForm({ ...form, preventDuplicates: e.target.checked })}
                  />
                  <label htmlFor="preventDupSwitch" className="form-check-label small fw-medium">
                    Prevent duplicate buyer records (match by email or company name &amp; country)
                  </label>
                </div>

                <div className="form-check form-switch">
                  <input
                    id="showDemoBannerSwitch"
                    type="checkbox"
                    className="form-check-input"
                    checked={Boolean(form.showDemoBanner)}
                    onChange={(e) => setForm({ ...form, showDemoBanner: e.target.checked })}
                  />
                  <label
                    htmlFor="showDemoBannerSwitch"
                    className="form-check-label small fw-medium"
                  >
                    Show sample-data demonstration notices across pages
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-top d-flex justify-content-end">
              <button
                type="submit"
                className="btn btn-primary d-inline-flex align-items-center gap-2 px-4"
              >
                <Save size={16} /> Save Settings
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="col-xl-5 d-flex flex-column gap-3">
        {/* Data Storage & Backup */}
        <div className="gb-card">
          <div className="gb-card-header">
            <h3 className="gb-card-title d-flex align-items-center gap-2">
              <ShieldCheck size={17} className="text-success" />
              LocalStorage Data &amp; Backups
            </h3>
          </div>
          <div className="gb-card-body d-flex flex-column gap-3">
            <div className="p-3 rounded-3 bg-light border small">
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Saved buyer records</span>
                <strong className="text-dark">{buyers.length}</strong>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-muted">Activity log entries</span>
                <strong className="text-dark">{activities.length}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Storage engine</span>
                <strong className="text-dark">Browser LocalStorage</strong>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 flex-fill"
                onClick={handleExportBackup}
              >
                <Download size={14} /> Export JSON Backup
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1 flex-fill"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} /> Restore JSON Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="d-none"
                onChange={handleImportBackup}
              />
            </div>

            <hr className="my-1" />

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1 flex-fill"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={14} /> Reset Sample Data
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 flex-fill"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={14} /> Clear All Buyers
              </button>
            </div>
          </div>
        </div>

        {/* Future API Adapter Note */}
        <div className="gb-card">
          <div className="gb-card-header">
            <h3 className="gb-card-title d-flex align-items-center gap-2">
              <Plug size={17} className="text-primary" />
              External Provider Configuration
            </h3>
          </div>
          <div className="gb-card-body small text-secondary">
            <p className="mb-2">
              This is a <strong>frontend-only demonstration application</strong>. No external API
              endpoints, API keys, or credentials are stored or invented here.
            </p>
            <p className="mb-0">
              When ready for production, connect an authorized data provider behind a secure
              backend proxy and swap the adapter implementation in{' '}
              <code>src/utils/mockApiAdapter.js</code>.
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Demonstration Dataset"
        message="This will replace your current buyers and activity log with the initial 12 sample demonstration records."
        confirmLabel="Reset Sample Data"
        confirmVariant="warning"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
      />

      <ConfirmModal
        open={confirmClear}
        title="Clear All Buyer Records"
        message="Are you sure you want to remove all saved buyer records from LocalStorage? Consider exporting a JSON or Excel backup first."
        confirmLabel="Clear Database"
        confirmVariant="danger"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearAllBuyers();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}
