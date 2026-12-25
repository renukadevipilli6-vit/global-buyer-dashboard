import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Database,
  Settings,
  FileSpreadsheet,
  ChevronDown,
  X,
} from 'lucide-react';
import { useBuyers } from '../context/BuyerContext';
import { getInitials } from '../utils/formatters';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Buyer research analytics & pipeline overview',
  },
  '/find-buyers': {
    title: 'Find Buyers',
    subtitle: 'Search sample companies and save prospects',
  },
  '/api-export': {
    title: 'API Export',
    subtitle: 'Simulated external adapter import workflow',
  },
  '/manual-research': {
    title: 'Manual Research',
    subtitle: 'Add or edit buyer records with validation',
  },
  '/buyer-database': {
    title: 'Buyer Database',
    subtitle: 'Filter, sort, verify, and manage saved buyers',
  },
  '/export-reports': {
    title: 'Export Reports',
    subtitle: 'Filter and download Excel (.xlsx) or CSV reports',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Preferences, adapter notes & LocalStorage backup',
  },
};

export default function TopNavbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings, stats, globalSearch, setGlobalSearch } = useBuyers();
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  useEffect(() => {
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/buyer-database' && location.pathname !== '/find-buyers') {
      navigate('/buyer-database');
    }
  };

  return (
    <header className="gb-topbar">
      <div className="d-flex align-items-center gap-3 gb-min-w-0">
        <button
          type="button"
          className="btn btn-light border gb-icon-btn d-lg-none flex-shrink-0"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <div className="gb-min-w-0">
          <h1 className="gb-page-title text-truncate">{meta.title}</h1>
          <p className="gb-page-subtitle text-truncate d-none d-sm-block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-md-3 flex-shrink-0">
        <form
          onSubmit={handleSearchSubmit}
          className="gb-topbar-search d-none d-md-block"
          role="search"
        >
          <Search size={15} className="gb-search-icon" />
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Quick search buyers..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            aria-label="Quick search buyers"
          />
          {globalSearch && (
            <button
              type="button"
              className="btn btn-link p-0 position-absolute end-0 top-50 translate-middle-y me-2 text-muted"
              onClick={() => setGlobalSearch('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </form>

        <div className="gb-dropdown" ref={dropdownRef}>
          <button
            type="button"
            className="btn btn-light border-0 bg-transparent d-flex align-items-center gap-2 px-2 py-1 rounded-3"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
          >
            <div className="gb-avatar">{getInitials(settings.profileName)}</div>
            <div className="text-start d-none d-xl-block" style={{ lineHeight: 1.2 }}>
              <div className="fw-semibold text-dark small">{settings.profileName}</div>
              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                {settings.profileRole}
              </div>
            </div>
            <ChevronDown size={15} className="text-muted d-none d-sm-block" />
          </button>

          {profileOpen && (
            <div className="gb-dropdown-menu">
              <div className="px-3 py-2 border-bottom mb-1">
                <div className="fw-bold text-dark small">{settings.profileName}</div>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                  {settings.agencyName}
                </div>
                <div className="mt-1">
                  <span className="gb-pill gb-pill-primary" style={{ fontSize: '0.68rem' }}>
                    {stats.total} Saved · {stats.countries} Countries
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="gb-dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/buyer-database');
                }}
              >
                <Database size={15} className="text-primary" />
                Buyer Database
              </button>
              <button
                type="button"
                className="gb-dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/export-reports');
                }}
              >
                <FileSpreadsheet size={15} className="text-success" />
                Export Reports
              </button>
              <button
                type="button"
                className="gb-dropdown-item"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
              >
                <Settings size={15} className="text-secondary" />
                Workspace Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
