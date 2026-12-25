import { useMemo, useState } from 'react';
import {
  CloudDownload,
  Search,
  CheckCircle2,
  AlertTriangle,
  Plug,
  Check,
  ShieldAlert,
  Database,
} from 'lucide-react';
import {
  API_PROVIDERS,
  COMPANY_TYPES,
  COUNTRIES,
  INDUSTRIES,
} from '../data/constants';
import { fetchBuyersFromProvider } from '../utils/mockApiAdapter';
import { useBuyers } from '../context/BuyerContext';
import { isDuplicateBuyer } from '../utils/formatters';
import DemoBanner from '../components/DemoBanner';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { SampleDataTag, VerificationBadge } from '../components/StatusBadge';
import { useNavigate } from 'react-router-dom';

export default function ApiExport() {
  const navigate = useNavigate();
  const { buyers, importBuyersBatch, settings, addToast } = useBuyers();

  const [providerId, setProviderId] = useState(
    settings.preferredAdapterId || API_PROVIDERS[0].id
  );
  const [country, setCountry] = useState('All');
  const [industry, setIndustry] = useState('All');
  const [companyType, setCompanyType] = useState('All');
  const [simulateError, setSimulateError] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [responseMeta, setResponseMeta] = useState(null);
  const [results, setResults] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const selectedProvider = useMemo(
    () => API_PROVIDERS.find((p) => p.id === providerId) || API_PROVIDERS[0],
    [providerId]
  );

  const duplicateMap = useMemo(() => {
    const map = {};
    results.forEach((rec) => {
      map[rec.id] = isDuplicateBuyer(rec, buyers);
    });
    return map;
  }, [results, buyers]);

  const selectableResults = useMemo(
    () => results.filter((rec) => !duplicateMap[rec.id] || !settings.preventDuplicates),
    [results, duplicateMap, settings.preventDuplicates]
  );

  const allSelected =
    selectableResults.length > 0 &&
    selectableResults.every((rec) => selectedIds.includes(rec.id));

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    setSelectedIds([]);
    setHasSearched(true);

    try {
      const response = await fetchBuyersFromProvider({
        providerId,
        country,
        industry,
        companyType,
        simulateError,
      });
      setResults(response.records);
      setResponseMeta({
        providerName: response.provider.name,
        fetchedAt: response.fetchedAt,
        total: response.total,
        disclaimer: response.disclaimer,
      });
      if (response.records.length === 0) {
        addToast('No sample records matched those filters. Try selecting "All".', 'info');
      } else {
        addToast(
          `Loaded ${response.records.length} sample demonstration records.`,
          'success'
        );
      }
    } catch (err) {
      setResults([]);
      setResponseMeta(null);
      setError(err.message || 'Simulated adapter request failed.');
      addToast('Simulated API error occurred.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectableResults.map((r) => r.id));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleImportSelected = () => {
    const toImport = results.filter((r) => selectedIds.includes(r.id));
    if (toImport.length === 0) {
      addToast('Select at least one buyer record to import.', 'warning');
      return;
    }

    const { addedCount, skippedCount } = importBuyersBatch(
      toImport,
      selectedProvider.name
    );

    if (addedCount > 0) {
      addToast(
        `Imported ${addedCount} sample buyer${addedCount > 1 ? 's' : ''}${
          skippedCount > 0 ? ` (${skippedCount} duplicate skipped)` : ''
        } into Buyer Database.`,
        'success'
      );
      setSelectedIds([]);
    } else {
      addToast(
        'All selected records already exist in your Buyer Database (duplicates skipped).',
        'warning'
      );
    }
  };

  return (
    <div>
      <DemoBanner message="API Export uses a local mock adapter to demonstrate the import workflow. No live API endpoints, credentials, or external company records are connected." />

      <div className="row g-3 mb-4">
        {/* Query Builder */}
        <div className="col-xl-8">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h2 className="gb-card-title d-flex align-items-center gap-2">
                  <CloudDownload size={18} className="text-primary" />
                  API Buyer Import Workbench
                </h2>
                <p className="gb-card-subtitle">
                  Choose an adapter template and filter criteria to simulate importing sample buyers
                </p>
              </div>
              <SampleDataTag label="Mock API Response" />
            </div>

            <form className="gb-card-body" onSubmit={handleSearch}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">API Provider Adapter</label>
                  <select
                    className="form-select"
                    value={providerId}
                    onChange={(e) => setProviderId(e.target.value)}
                  >
                    {API_PROVIDERS.map((provider) => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name} ({provider.tier})
                      </option>
                    ))}
                  </select>
                  <div className="form-text">{selectedProvider.description}</div>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Country</label>
                  <select
                    className="form-select"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="All">All Countries</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Industry</label>
                  <select
                    className="form-select"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  >
                    <option value="All">All Industries</option>
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label">Company Type</label>
                  <select
                    className="form-select"
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value)}
                  >
                    <option value="All">All Company Types</option>
                    {COMPANY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-4 pt-3 border-top">
                <div className="form-check form-switch mb-0">
                  <input
                    id="simulateErrorSwitch"
                    type="checkbox"
                    className="form-check-input"
                    checked={simulateError}
                    onChange={(e) => setSimulateError(e.target.checked)}
                  />
                  <label htmlFor="simulateErrorSwitch" className="form-check-label small text-muted">
                    Simulate error state (for testing)
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary d-inline-flex align-items-center gap-2 px-4"
                  disabled={loading}
                >
                  <Search size={16} />
                  {loading ? 'Querying Sample Adapter...' : 'Search / Fetch Sample Buyers'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Integration Readiness Card */}
        <div className="col-xl-4">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <h3 className="gb-card-title d-flex align-items-center gap-2">
                <Plug size={17} className="text-primary" />
                Provider Adapter Status
              </h3>
            </div>
            <div className="gb-card-body d-flex flex-column gap-3 small">
              <div className="p-3 rounded-3 bg-light border">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-semibold text-dark">Mode</span>
                  <span className="gb-pill gb-pill-warning">Offline Mock</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-semibold text-dark">External Endpoint</span>
                  <span className="text-muted">Not configured</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-semibold text-dark">Credentials</span>
                  <span className="text-muted">None required (Demo)</span>
                </div>
              </div>

              <div className="text-secondary">
                <div className="fw-semibold text-dark mb-1">Future-Ready Architecture</div>
                <p className="mb-2">
                  The adapter interface lives in <code>src/utils/mockApiAdapter.js</code>. To
                  integrate an authorized provider later, replace{' '}
                  <code>fetchBuyersFromProvider()</code> with a call to your own authorized backend
                  proxy that securely holds provider credentials.
                </p>
                <div className="d-flex align-items-start gap-2 text-muted">
                  <ShieldAlert size={15} className="flex-shrink-0 text-warning mt-1" />
                  <span>
                    No third-party endpoints, tokens, or scraped results are fabricated in this app.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="gb-card overflow-hidden">
        <div className="gb-card-header">
          <div>
            <h3 className="gb-card-title">Import Results</h3>
            <p className="gb-card-subtitle">
              {responseMeta
                ? `${responseMeta.total} sample record(s) from ${responseMeta.providerName}`
                : 'Select buyers below after running a search to import into Buyer Database'}
            </p>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            {results.length > 0 && (
              <>
                <span className="small text-muted">
                  <strong className="text-dark">{selectedIds.length}</strong> selected
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
                  disabled={selectedIds.length === 0}
                  onClick={handleImportSelected}
                >
                  <CloudDownload size={14} />
                  Import Selected Buyers ({selectedIds.length})
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
              onClick={() => navigate('/buyer-database')}
            >
              <Database size={14} />
              View Database
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingState label="Simulating authorized provider adapter request..." />
        ) : error ? (
          <div className="p-4">
            <div className="alert alert-danger d-flex align-items-start gap-2 mb-0">
              <AlertTriangle size={18} className="flex-shrink-0 mt-1" />
              <div className="flex-grow-1">
                <div className="fw-bold mb-1">Import Request Failed</div>
                <div className="small mb-2">{error}</div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => {
                    setSimulateError(false);
                    setError('');
                    setHasSearched(false);
                  }}
                >
                  Disable Simulated Error &amp; Reset
                </button>
              </div>
            </div>
          </div>
        ) : !hasSearched ? (
          <EmptyState
            icon={CloudDownload}
            title="Ready to run a sample import"
            description='Choose an adapter template, optionally narrow by country, industry, or company type, and click "Search / Fetch Sample Buyers".'
          />
        ) : results.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No sample records matched your query"
            description='Try setting Country, Industry, or Company Type to "All" and running the query again.'
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table gb-table align-middle">
                <thead>
                  <tr>
                    <th style={{ width: 42 }}>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={allSelected}
                        disabled={selectableResults.length === 0}
                        onChange={toggleSelectAll}
                        aria-label="Select all available records"
                      />
                    </th>
                    <th>Company (Sample)</th>
                    <th>Country</th>
                    <th>Contact</th>
                    <th>Industry</th>
                    <th>Company Type</th>
                    <th>Status</th>
                    <th>Import Check</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((rec) => {
                    const isDup = duplicateMap[rec.id];
                    const isChecked = selectedIds.includes(rec.id);
                    const disabled = isDup && settings.preventDuplicates;
                    return (
                      <tr key={rec.id} className={isChecked ? 'selected-row' : ''}>
                        <td>
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={isChecked}
                            disabled={disabled}
                            onChange={() => toggleRow(rec.id)}
                            aria-label={`Select ${rec.companyName}`}
                          />
                        </td>
                        <td>
                          <div className="fw-semibold text-dark">{rec.companyName}</div>
                          <div className="text-muted small">{rec.email}</div>
                        </td>
                        <td>{rec.country}</td>
                        <td className="text-muted small">{rec.contactPerson}</td>
                        <td className="small">{rec.industry}</td>
                        <td>
                          <span className="gb-pill gb-pill-neutral">{rec.companyType}</span>
                        </td>
                        <td>
                          <VerificationBadge status={rec.verificationStatus} />
                        </td>
                        <td>
                          {isDup ? (
                            <span className="gb-pill gb-pill-success">
                              <Check size={12} /> Already Saved
                            </span>
                          ) : (
                            <span className="gb-pill gb-pill-primary">
                              <CheckCircle2 size={12} /> Ready (Sample)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {responseMeta && (
              <div className="px-3 py-2 bg-light border-top small text-muted d-flex flex-wrap justify-content-between gap-2">
                <span>{responseMeta.disclaimer}</span>
                <span>Adapter: {responseMeta.providerName}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
