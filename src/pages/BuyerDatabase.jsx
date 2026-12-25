import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  Pencil,
  Trash2,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Database,
} from 'lucide-react';
import { COUNTRIES, INDUSTRIES, VERIFICATION_STATUSES } from '../data/constants';
import { useBuyers } from '../context/BuyerContext';
import { exportBuyersToExcel } from '../utils/exportUtils';
import { normalizeText } from '../utils/formatters';
import DemoBanner from '../components/DemoBanner';
import BuyerDetailModal from '../components/BuyerDetailModal';
import ConfirmModal from '../components/ConfirmModal';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { SampleDataTag, SourceBadge, VerificationBadge } from '../components/StatusBadge';

export default function BuyerDatabase() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    buyers,
    settings,
    globalSearch,
    setGlobalSearch,
    setSelectedIdsForExport,
    deleteBuyer,
    deleteBuyersBatch,
    logActivity,
    addToast,
  } = useBuyers();

  const [query, setQuery] = useState(globalSearch || '');
  const [countryFilter, setCountryFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState(searchParams.get('source') || 'All');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(settings.pageSize || 10);

  const [selectedIds, setSelectedIds] = useState([]);
  const [viewingBuyer, setViewingBuyer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Sync top navbar quick search into local query
  useEffect(() => {
    setQuery(globalSearch || '');
    setCurrentPage(1);
  }, [globalSearch]);

  // Sync query params when clicked from dashboard stat cards (and clear when removed)
  useEffect(() => {
    const src = searchParams.get('source');
    const st = searchParams.get('status');
    setSourceFilter(src || 'All');
    setStatusFilter(st || 'All');
  }, [searchParams]);

  const filteredAndSorted = useMemo(() => {
    const q = normalizeText(query);
    const filtered = buyers.filter((b) => {
      const matchesQ =
        !q ||
        normalizeText(b.companyName).includes(q) ||
        normalizeText(b.contactPerson).includes(q) ||
        normalizeText(b.email).includes(q) ||
        normalizeText(b.country).includes(q) ||
        normalizeText(b.industry).includes(q);
      const matchesCountry = countryFilter === 'All' || b.country === countryFilter;
      const matchesIndustry = industryFilter === 'All' || b.industry === industryFilter;
      const matchesSource = sourceFilter === 'All' || b.source === sourceFilter;
      const matchesStatus = statusFilter === 'All' || b.verificationStatus === statusFilter;
      return matchesQ && matchesCountry && matchesIndustry && matchesSource && matchesStatus;
    });

    filtered.sort((a, b) => {
      const aVal = normalizeText(a[sortField]);
      const bVal = normalizeText(b[sortField]);
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [buyers, query, countryFilter, industryFilter, sourceFilter, statusFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const allOnPageSelected =
    paginatedRows.length > 0 && paginatedRows.every((row) => selectedIds.includes(row.id));

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown size={13} className="ms-1 text-muted opacity-50" />;
    return sortDir === 'asc' ? (
      <ArrowUp size={13} className="ms-1 text-primary" />
    ) : (
      <ArrowDown size={13} className="ms-1 text-primary" />
    );
  };

  const toggleSelectPage = () => {
    if (allOnPageSelected) {
      const pageIds = new Set(paginatedRows.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const next = new Set(selectedIds);
      paginatedRows.forEach((r) => next.add(r.id));
      setSelectedIds(Array.from(next));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setQuery('');
    setGlobalSearch('');
    setCountryFilter('All');
    setIndustryFilter('All');
    setSourceFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  const handleBulkExport = () => {
    const subset = buyers.filter((b) => selectedIds.includes(b.id));
    if (subset.length === 0) return;
    try {
      const file = exportBuyersToExcel(subset, 'selected-buyers-export');
      logActivity(
        'export',
        `Exported ${subset.length} selected buyers`,
        `Generated Excel workbook: ${file}`
      );
      addToast(`Exported ${subset.length} selected record(s) to Excel.`, 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  return (
    <div>
      <DemoBanner />

      {/* Filter Toolbar */}
      <div className="gb-card mb-3">
        <div className="gb-card-body">
          <div className="row g-3 align-items-end">
            <div className="col-lg-3 col-md-6">
              <label className="form-label">Search Records</label>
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
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setGlobalSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>

            <div className="col-lg-2 col-md-6 col-sm-6">
              <label className="form-label">Country</label>
              <select
                className="form-select"
                value={countryFilter}
                onChange={(e) => {
                  setCountryFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Countries</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-4 col-sm-6">
              <label className="form-label">Industry</label>
              <select
                className="form-select"
                value={industryFilter}
                onChange={(e) => {
                  setIndustryFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Industries</option>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-4 col-sm-6">
              <label className="form-label">Source</label>
              <select
                className="form-select"
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Sources</option>
                <option value="API">API Imported</option>
                <option value="Manual">Manual Entry</option>
              </select>
            </div>

            <div className="col-lg-3 col-md-4 col-sm-6">
              <label className="form-label">Verification Status</label>
              <div className="d-flex gap-2">
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="All">All Statuses</option>
                  {VERIFICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-light border gb-icon-btn flex-shrink-0"
                  style={{ height: 38, width: 38 }}
                  title="Reset filters"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Selection Bar */}
      {selectedIds.length > 0 && (
        <div className="alert alert-primary d-flex flex-wrap align-items-center justify-content-between gap-2 py-2 px-3 mb-3">
          <div className="small fw-semibold">
            {selectedIds.length} buyer record{selectedIds.length > 1 ? 's' : ''} selected
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
              onClick={handleBulkExport}
            >
              <FileSpreadsheet size={14} /> Export Selected (.xlsx)
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary bg-white"
              onClick={() => {
                setSelectedIdsForExport(selectedIds);
                navigate('/export-reports');
              }}
            >
              Open in Export Reports
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger bg-white d-inline-flex align-items-center gap-1"
              onClick={() => setConfirmBulkDelete(true)}
            >
              <Trash2 size={14} /> Delete Selected
            </button>
            <button
              type="button"
              className="btn btn-sm btn-link text-decoration-none p-1"
              onClick={() => setSelectedIds([])}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Main Database Table Card */}
      <div className="gb-card overflow-hidden">
        <div className="gb-card-header">
          <div>
            <h2 className="gb-card-title">Saved Buyer Records</h2>
            <p className="gb-card-subtitle">
              {filteredAndSorted.length} matching record{filteredAndSorted.length !== 1 ? 's' : ''} (total {buyers.length} stored locally)
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
            onClick={() => navigate('/manual-research')}
          >
            <Plus size={15} /> Add Buyer
          </button>
        </div>

        {paginatedRows.length === 0 ? (
          <EmptyState
            icon={Database}
            title="No buyer records match your criteria"
            description="Adjust your search or filters, or add new buyer records via Manual Research or API Export."
            action={
              <div className="d-flex justify-content-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-light border"
                  onClick={handleResetFilters}
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => navigate('/manual-research')}
                >
                  Add Buyer
                </button>
              </div>
            }
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="table gb-table align-middle">
                <thead>
                  <tr>
                    <th style={{ width: 36 }}>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={allOnPageSelected}
                        onChange={toggleSelectPage}
                        aria-label="Select all buyers on current page"
                      />
                    </th>
                    <th
                      className="gb-sortable-th"
                      onClick={() => toggleSort('companyName')}
                    >
                      Company {renderSortIcon('companyName')}
                    </th>
                    <th className="gb-sortable-th" onClick={() => toggleSort('country')}>
                      Country {renderSortIcon('country')}
                    </th>
                    <th
                      className="gb-sortable-th"
                      onClick={() => toggleSort('contactPerson')}
                    >
                      Contact {renderSortIcon('contactPerson')}
                    </th>
                    <th className="gb-sortable-th" onClick={() => toggleSort('email')}>
                      Email {renderSortIcon('email')}
                    </th>
                    <th className="gb-sortable-th" onClick={() => toggleSort('industry')}>
                      Industry {renderSortIcon('industry')}
                    </th>
                    <th className="gb-sortable-th" onClick={() => toggleSort('source')}>
                      Source {renderSortIcon('source')}
                    </th>
                    <th
                      className="gb-sortable-th"
                      onClick={() => toggleSort('verificationStatus')}
                    >
                      Status {renderSortIcon('verificationStatus')}
                    </th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.map((buyer) => {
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
                        <td>
                          <div className="fw-semibold text-dark">{buyer.companyName}</div>
                          {buyer.isSampleData && (
                            <div className="mt-1">
                              <SampleDataTag />
                            </div>
                          )}
                        </td>
                        <td className="text-nowrap">{buyer.country}</td>
                        <td>{buyer.contactPerson || '—'}</td>
                        <td className="small text-muted gb-email-cell" title={buyer.email}>
                          {buyer.email}
                        </td>
                        <td className="small">{buyer.industry}</td>
                        <td>
                          <SourceBadge source={buyer.source} />
                        </td>
                        <td>
                          <VerificationBadge status={buyer.verificationStatus} />
                        </td>
                        <td className="text-end text-nowrap">
                          <div className="d-inline-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-light border gb-icon-btn"
                              title="View details"
                              onClick={() => setViewingBuyer(buyer)}
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-light border gb-icon-btn"
                              title="Edit buyer"
                              onClick={() =>
                                navigate(`/manual-research?edit=${encodeURIComponent(buyer.id)}`)
                              }
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-light border text-danger gb-icon-btn"
                              title="Delete buyer"
                              onClick={() => setDeleteTarget(buyer)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={safePage}
              totalItems={filteredAndSorted.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setCurrentPage(1);
              }}
            />
          </>
        )}
      </div>

      <BuyerDetailModal
        buyer={viewingBuyer}
        mode="database"
        onClose={() => setViewingBuyer(null)}
        onEdit={(b) => {
          setViewingBuyer(null);
          navigate(`/manual-research?edit=${encodeURIComponent(b.id)}`);
        }}
        onDelete={(b) => {
          setViewingBuyer(null);
          setDeleteTarget(b);
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Buyer Record"
        message={`Are you sure you want to delete "${deleteTarget?.companyName}"? This cannot be undone.`}
        confirmLabel="Delete Buyer"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteBuyer(deleteTarget.id);
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
            addToast(`Deleted "${deleteTarget.companyName}".`, 'warning');
          }
          setDeleteTarget(null);
        }}
      />

      <ConfirmModal
        open={confirmBulkDelete}
        title="Delete Selected Buyers"
        message={`Are you sure you want to permanently delete ${selectedIds.length} selected buyer record(s)?`}
        confirmLabel={`Delete ${selectedIds.length} Record(s)`}
        onCancel={() => setConfirmBulkDelete(false)}
        onConfirm={() => {
          const count = deleteBuyersBatch(selectedIds);
          setSelectedIds([]);
          setConfirmBulkDelete(false);
          addToast(`Deleted ${count} buyer record(s).`, 'warning');
        }}
      />
    </div>
  );
}
