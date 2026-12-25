import { useEffect, useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  FileDown,
  RotateCcw,
  Search,
  CheckSquare,
  Download,
} from 'lucide-react';
import { COUNTRIES, INDUSTRIES, VERIFICATION_STATUSES } from '../data/constants';
import { useBuyers } from '../context/BuyerContext';
import { exportBuyersToCSV, exportBuyersToExcel } from '../utils/exportUtils';
import { formatDate, normalizeText } from '../utils/formatters';
import DemoBanner from '../components/DemoBanner';
import EmptyState from '../components/EmptyState';
import { SourceBadge, VerificationBadge } from '../components/StatusBadge';

export default function ExportReports() {
  const {
    buyers,
    selectedIdsForExport,
    setSelectedIdsForExport,
    logActivity,
    addToast,
  } = useBuyers();

  const [query, setQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => selectedIdsForExport || []);

  useEffect(() => {
    if (selectedIdsForExport.length > 0) {
      setSelectedIds(selectedIdsForExport);
      setSelectedIdsForExport([]);
    }
  }, [selectedIdsForExport, setSelectedIdsForExport]);

  const filteredBuyers = useMemo(() => {
    const q = normalizeText(query);
    return buyers.filter((b) => {
      const matchesQ =
        !q ||
        normalizeText(b.companyName).includes(q) ||
        normalizeText(b.contactPerson).includes(q) ||
        normalizeText(b.email).includes(q);
      const matchesCountry = countryFilter === 'All' || b.country === countryFilter;
      const matchesIndustry = industryFilter === 'All' || b.industry === industryFilter;
      const matchesSource = sourceFilter === 'All' || b.source === sourceFilter;
      const matchesStatus = statusFilter === 'All' || b.verificationStatus === statusFilter;

      const created = b.createdAt ? new Date(b.createdAt) : null;
      const matchesFrom = !dateFrom || (created && created >= new Date(`${dateFrom}T00:00:00`));
      const matchesTo = !dateTo || (created && created <= new Date(`${dateTo}T23:59:59`));

      return (
        matchesQ &&
        matchesCountry &&
        matchesIndustry &&
        matchesSource &&
        matchesStatus &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [buyers, query, countryFilter, industryFilter, sourceFilter, statusFilter, dateFrom, dateTo]);

  const selectedRecords = useMemo(
    () => buyers.filter((b) => selectedIds.includes(b.id)),
    [buyers, selectedIds]
  );

  const allFilteredSelected =
    filteredBuyers.length > 0 && filteredBuyers.every((b) => selectedIds.includes(b.id));

  const toggleSelectAllFiltered = () => {
    if (allFilteredSelected) {
      const filteredSet = new Set(filteredBuyers.map((b) => b.id));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      const next = new Set(selectedIds);
      filteredBuyers.forEach((b) => next.add(b.id));
      setSelectedIds(Array.from(next));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExport = (records, format, prefix, label) => {
    if (records.length === 0) {
      addToast(`No records available for "${label}".`, 'warning');
      return;
    }
    try {
      const filename =
        format === 'xlsx'
          ? exportBuyersToExcel(records, prefix)
          : exportBuyersToCSV(records, prefix);
      logActivity('export', `${label} (${records.length})`, `Downloaded ${filename}`);
      addToast(`Downloaded ${filename} (${records.length} records).`, 'success');
    } catch (err) {
      addToast(err.message || 'Export failed.', 'danger');
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCountryFilter('All');
    setIndustryFilter('All');
    setSourceFilter('All');
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div>
      <DemoBanner message="Excel (.xlsx) workbooks generated via SheetJS include both a Buyers sheet and a Summary KPI sheet, clearly flagging sample records." />

      {/* Export Action Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="gb-card h-100">
            <div className="gb-card-body d-flex flex-column">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div
                  className="gb-stat-icon"
                  style={{ backgroundColor: '#ecfdf5', color: '#059669' }}
                >
                  <FileSpreadsheet size={20} />
                </div>
                <div>
                  <h6 className="fw-bold mb-0">Export All Buyers</h6>
                  <span className="small text-muted">{buyers.length} total records</span>
                </div>
              </div>
              <p className="small text-secondary flex-grow-1">
                Download your entire Buyer Database as a formatted Excel workbook (.xlsx) with a
                summary sheet.
              </p>
              <button
                type="button"
                className="btn btn-success btn-sm d-inline-flex align-items-center justify-content-center gap-2"
                disabled={buyers.length === 0}
                onClick={() =>
                  handleExport(buyers, 'xlsx', 'all-global-buyers', 'Exported all buyers to Excel')
                }
              >
                <Download size={15} /> Export All (.xlsx)
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="gb-card h-100">
            <div className="gb-card-body d-flex flex-column">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div
                  className="gb-stat-icon"
                  style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}
                >
                  <CheckSquare size={20} />
                </div>
                <div>
                  <h6 className="fw-bold mb-0">Export Selected Buyers</h6>
                  <span className="small text-muted">{selectedRecords.length} selected</span>
                </div>
              </div>
              <p className="small text-secondary flex-grow-1">
                Check specific rows in the table below and export only those chosen buyers to Excel
                (.xlsx).
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center justify-content-center gap-2"
                disabled={selectedRecords.length === 0}
                onClick={() =>
                  handleExport(
                    selectedRecords,
                    'xlsx',
                    'selected-global-buyers',
                    'Exported selected buyers to Excel'
                  )
                }
              >
                <FileSpreadsheet size={15} /> Export Selected ({selectedRecords.length})
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="gb-card h-100">
            <div className="gb-card-body d-flex flex-column">
              <div className="d-flex align-items-center gap-2 mb-2">
                <div
                  className="gb-stat-icon"
                  style={{ backgroundColor: '#f0f9ff', color: '#0284c7' }}
                >
                  <FileDown size={20} />
                </div>
                <div>
                  <h6 className="fw-bold mb-0">Export Filtered CSV / Excel</h6>
                  <span className="small text-muted">{filteredBuyers.length} matching filters</span>
                </div>
              </div>
              <p className="small text-secondary flex-grow-1">
                Download records matching your active filters below as CSV or Excel (.xlsx).
              </p>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm flex-fill d-inline-flex align-items-center justify-content-center gap-1"
                  disabled={filteredBuyers.length === 0}
                  onClick={() =>
                    handleExport(
                      filteredBuyers,
                      'csv',
                      'filtered-global-buyers',
                      'Exported filtered buyers to CSV'
                    )
                  }
                >
                  <FileDown size={14} /> CSV
                </button>
                <button
                  type="button"
                  className="btn btn-outline-success btn-sm flex-fill d-inline-flex align-items-center justify-content-center gap-1"
                  disabled={filteredBuyers.length === 0}
                  onClick={() =>
                    handleExport(
                      filteredBuyers,
                      'xlsx',
                      'filtered-global-buyers',
                      'Exported filtered buyers to Excel'
                    )
                  }
                >
                  <FileSpreadsheet size={14} /> Excel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      <div className="gb-card mb-3">
        <div className="gb-card-header">
          <div>
            <h2 className="gb-card-title">Filter Records Before Exporting</h2>
            <p className="gb-card-subtitle">
              Narrow down buyers by geography, industry, source, status, or date added
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
            onClick={resetFilters}
          >
            <RotateCcw size={14} /> Reset Filters
          </button>
        </div>
        <div className="gb-card-body">
          <div className="row g-3">
            <div className="col-lg-3 col-md-6">
              <label className="form-label">Search</label>
              <div className="position-relative">
                <Search
                  size={15}
                  className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                />
                <input
                  type="text"
                  className="form-control ps-5"
                  placeholder="Company, contact, email..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="col-lg-2 col-md-3 col-sm-6">
              <label className="form-label">Country</label>
              <select
                className="form-select"
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
              >
                <option value="All">All Countries</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-3 col-sm-6">
              <label className="form-label">Industry</label>
              <select
                className="form-select"
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
              >
                <option value="All">All Industries</option>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-1 col-md-3 col-sm-6" style={{ minWidth: 135 }}>
              <label className="form-label">Source</label>
              <select
                className="form-select"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="API">API</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            <div className="col-lg-2 col-md-3 col-sm-6">
              <label className="form-label">Verification Status</label>
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {VERIFICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-3 col-md-3 col-sm-6">
              <label className="form-label">Date Added From</label>
              <input
                type="date"
                className="form-control"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>

            <div className="col-lg-3 col-md-3 col-sm-6">
              <label className="form-label">Date Added To</label>
              <input
                type="date"
                className="form-control"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Preview Table */}
      <div className="gb-card overflow-hidden">
        <div className="gb-card-header">
          <div>
            <h3 className="gb-card-title">Export Preview Table</h3>
            <p className="gb-card-subtitle">
              Showing {filteredBuyers.length} filtered record(s) · {selectedRecords.length} selected for custom export
            </p>
          </div>
          {selectedRecords.length > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none p-0"
              onClick={() => setSelectedIds([])}
            >
              Clear selection ({selectedRecords.length})
            </button>
          )}
        </div>

        {filteredBuyers.length === 0 ? (
          <EmptyState
            icon={FileSpreadsheet}
            title="No records match these export filters"
            description="Adjust or reset your filters to preview buyer records for export."
            action={
              <button type="button" className="btn btn-sm btn-primary" onClick={resetFilters}>
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="table gb-table align-middle">
              <thead>
                <tr>
                  <th style={{ width: 42 }}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAllFiltered}
                      aria-label="Select all filtered buyers"
                    />
                  </th>
                  <th>Company</th>
                  <th>Country</th>
                  <th>Contact Person</th>
                  <th>Email</th>
                  <th>Industry</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Date Added</th>
                </tr>
              </thead>
              <tbody>
                {filteredBuyers.map((buyer) => {
                  const checked = selectedIds.includes(buyer.id);
                  return (
                    <tr key={buyer.id} className={checked ? 'selected-row' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={checked}
                          onChange={() => toggleRow(buyer.id)}
                          aria-label={`Select ${buyer.companyName}`}
                        />
                      </td>
                      <td className="fw-semibold text-dark">{buyer.companyName}</td>
                      <td>{buyer.country}</td>
                      <td>{buyer.contactPerson || '—'}</td>
                      <td className="small text-muted gb-email-cell">{buyer.email}</td>
                      <td className="small">{buyer.industry}</td>
                      <td>
                        <SourceBadge source={buyer.source} />
                      </td>
                      <td>
                        <VerificationBadge status={buyer.verificationStatus} />
                      </td>
                      <td className="small text-muted text-nowrap">{formatDate(buyer.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
