import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Eye,
  BookmarkPlus,
  Check,
  RotateCcw,
  Globe2,
  Briefcase,
  Building2,
} from 'lucide-react';
import { SAMPLE_DISCOVERY_CATALOG } from '../data/mockCatalog';
import {
  COUNTRIES,
  INDUSTRIES,
  RECRUITMENT_TYPES,
  VERIFICATION_STATUSES,
} from '../data/constants';
import { useBuyers } from '../context/BuyerContext';
import { isDuplicateBuyer, normalizeText } from '../utils/formatters';
import DemoBanner from '../components/DemoBanner';
import BuyerDetailModal from '../components/BuyerDetailModal';
import EmptyState from '../components/EmptyState';
import { SampleDataTag, VerificationBadge } from '../components/StatusBadge';

export default function FindBuyers() {
  const { buyers, addBuyer, addToast, globalSearch, setGlobalSearch } = useBuyers();

  const [companyQuery, setCompanyQuery] = useState(globalSearch || '');
  const [countryFilter, setCountryFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [recruitmentFilter, setRecruitmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [viewingBuyer, setViewingBuyer] = useState(null);

  useEffect(() => {
    setCompanyQuery(globalSearch || '');
  }, [globalSearch]);

  const filteredCatalog = useMemo(() => {
    const q = normalizeText(companyQuery);
    return SAMPLE_DISCOVERY_CATALOG.filter((item) => {
      const matchesQuery =
        !q ||
        normalizeText(item.companyName).includes(q) ||
        normalizeText(item.contactPerson).includes(q) ||
        normalizeText(item.companyDescription).includes(q) ||
        normalizeText(item.industry).includes(q);
      const matchesCountry = countryFilter === 'All' || item.country === countryFilter;
      const matchesIndustry = industryFilter === 'All' || item.industry === industryFilter;
      const matchesRecruitment =
        recruitmentFilter === 'All' || item.recruitmentType === recruitmentFilter;
      const matchesStatus =
        statusFilter === 'All' || item.verificationStatus === statusFilter;
      return (
        matchesQuery &&
        matchesCountry &&
        matchesIndustry &&
        matchesRecruitment &&
        matchesStatus
      );
    });
  }, [companyQuery, countryFilter, industryFilter, recruitmentFilter, statusFilter]);

  const checkSaved = (item) => isDuplicateBuyer(item, buyers);

  const handleSave = (item) => {
    const result = addBuyer({
      companyName: item.companyName,
      website: item.website,
      country: item.country,
      contactPerson: item.contactPerson,
      email: item.email,
      phone: item.phone,
      industry: item.industry,
      companyType: item.companyType,
      recruitmentType: item.recruitmentType,
      companyDescription: item.companyDescription,
      source: 'API',
      sourceDetail: 'Find Buyers (Sample Catalog)',
      verificationStatus: item.verificationStatus,
      isSampleData: true,
    });

    if (result.ok) {
      addToast(`Saved "${item.companyName}" (sample data) to Buyer Database.`, 'success');
    } else {
      addToast(result.message, 'warning');
    }
  };

  const resetFilters = () => {
    setCompanyQuery('');
    setGlobalSearch('');
    setCountryFilter('All');
    setIndustryFilter('All');
    setRecruitmentFilter('All');
    setStatusFilter('All');
  };

  return (
    <div>
      <DemoBanner message="Every company and contact listed in Find Buyers is synthetic sample demonstration data (using .example domains). These are not real companies or verified contacts." />

      {/* Search & Filters Card */}
      <div className="gb-card mb-4">
        <div className="gb-card-body">
          <div className="row g-3 align-items-end">
            <div className="col-lg-4 col-md-6">
              <label className="form-label">Company Search</label>
              <div className="position-relative">
                <Search
                  size={15}
                  className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"
                />
                <input
                  type="text"
                  className="form-control ps-5"
                  placeholder="Search company, contact, or keyword..."
                  value={companyQuery}
                  onChange={(e) => setCompanyQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="col-lg-2 col-md-6 col-sm-6">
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

            <div className="col-lg-2 col-md-4 col-sm-6">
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

            <div className="col-lg-2 col-md-4 col-sm-6">
              <label className="form-label">Recruitment Type</label>
              <select
                className="form-select"
                value={recruitmentFilter}
                onChange={(e) => setRecruitmentFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                {RECRUITMENT_TYPES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-lg-2 col-md-4 col-sm-6">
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
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3 pt-3 border-top">
            <div className="d-flex align-items-center gap-2 small text-muted">
              <span>
                Showing <strong className="text-dark">{filteredCatalog.length}</strong> of{' '}
                {SAMPLE_DISCOVERY_CATALOG.length} sample buyers
              </span>
              <SampleDataTag label="Sample Catalog" />
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
                onClick={resetFilters}
              >
                <RotateCcw size={14} /> Reset Filters
              </button>
              <div className="btn-group btn-group-sm" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setViewMode('grid')}
                  title="Card view"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  type="button"
                  className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setViewMode('table')}
                  title="Table view"
                >
                  <List size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredCatalog.length === 0 ? (
        <div className="gb-card">
          <EmptyState
            icon={Search}
            title="No matching sample buyers found"
            description="Try broadening your search keyword or clearing one or more filters."
            action={
              <button type="button" className="btn btn-sm btn-primary" onClick={resetFilters}>
                Clear All Filters
              </button>
            }
          />
        </div>
      ) : viewMode === 'grid' ? (
        <div className="row g-3">
          {filteredCatalog.map((item) => {
            const saved = checkSaved(item);
            return (
              <div key={item.id} className="col-md-6 col-xl-4">
                <div className="gb-buyer-card">
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2 gb-min-w-0">
                      <div
                        className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width: 40, height: 40, backgroundColor: '#eff6ff', color: '#2563eb' }}
                      >
                        <Building2 size={19} />
                      </div>
                      <div className="gb-min-w-0">
                        <h6 className="fw-bold text-dark mb-0 text-truncate">{item.companyName}</h6>
                        <div className="text-muted small text-truncate">{item.contactPerson}</div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-wrap gap-1 mb-2">
                    <VerificationBadge status={item.verificationStatus} />
                    <SampleDataTag />
                  </div>

                  <p className="text-secondary small gb-truncate-2 mb-3 flex-grow-1">
                    {item.companyDescription}
                  </p>

                  <div className="small text-muted d-flex flex-column gap-1 mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <Globe2 size={13} className="text-primary flex-shrink-0" />
                      <span>{item.country}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <Briefcase size={13} className="text-primary flex-shrink-0" />
                      <span className="text-truncate">
                        {item.industry} · {item.recruitmentType}
                      </span>
                    </div>
                  </div>

                  <div className="d-flex gap-2 pt-2 border-top mt-auto">
                    <button
                      type="button"
                      className="btn btn-sm btn-light border flex-fill d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={() => setViewingBuyer({ ...item, isSampleData: true, source: 'API' })}
                    >
                      <Eye size={14} /> View Details
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm flex-fill d-inline-flex align-items-center justify-content-center gap-1 ${
                        saved ? 'btn-success' : 'btn-primary'
                      }`}
                      disabled={saved}
                      onClick={() => handleSave(item)}
                    >
                      {saved ? <Check size={14} /> : <BookmarkPlus size={14} />}
                      {saved ? 'Saved' : 'Save Buyer'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="gb-card overflow-hidden">
          <div className="table-responsive">
            <table className="table gb-table align-middle">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Country</th>
                  <th>Industry</th>
                  <th>Recruitment Type</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCatalog.map((item) => {
                  const saved = checkSaved(item);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="fw-semibold text-dark">{item.companyName}</div>
                        <div className="text-muted small">{item.email}</div>
                      </td>
                      <td>{item.country}</td>
                      <td>{item.industry}</td>
                      <td className="text-muted small">{item.recruitmentType}</td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          <VerificationBadge status={item.verificationStatus} />
                          <SampleDataTag />
                        </div>
                      </td>
                      <td className="text-end text-nowrap">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
                            onClick={() =>
                              setViewingBuyer({ ...item, isSampleData: true, source: 'API' })
                            }
                          >
                            <Eye size={13} /> Details
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                              saved ? 'btn-success' : 'btn-primary'
                            }`}
                            disabled={saved}
                            onClick={() => handleSave(item)}
                          >
                            {saved ? <Check size={13} /> : <BookmarkPlus size={13} />}
                            {saved ? 'Saved' : 'Save'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BuyerDetailModal
        buyer={viewingBuyer}
        mode="discovery"
        isSaved={viewingBuyer ? checkSaved(viewingBuyer) : false}
        onClose={() => setViewingBuyer(null)}
        onSave={(item) => handleSave(item)}
      />
    </div>
  );
}
