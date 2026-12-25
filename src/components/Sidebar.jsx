import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  CloudDownload,
  FilePenLine,
  Database,
  FileSpreadsheet,
  Settings,
  Globe2,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useBuyers } from '../context/BuyerContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/find-buyers', label: 'Find Buyers', icon: Search },
  { to: '/api-export', label: 'API Export', icon: CloudDownload },
  { to: '/manual-research', label: 'Manual Research', icon: FilePenLine },
  { to: '/buyer-database', label: 'Buyer Database', icon: Database, showCount: true },
  { to: '/export-reports', label: 'Export Reports', icon: FileSpreadsheet },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { stats } = useBuyers();

  return (
    <>
      {mobileOpen && (
        <div
          className="gb-sidebar-backdrop d-lg-none"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`gb-sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="d-flex align-items-center justify-content-between">
          <NavLink to="/" className="gb-sidebar-brand flex-grow-1" onClick={onClose}>
            <div className="gb-brand-icon">
              <Globe2 size={20} strokeWidth={2.2} />
            </div>
            <div className="gb-min-w-0">
              <div className="gb-brand-title text-truncate">GlobalBuyer</div>
              <div className="gb-brand-subtitle text-truncate">Research &amp; CRM</div>
            </div>
          </NavLink>
          <button
            type="button"
            className="btn btn-link text-white-50 d-lg-none me-2 p-1"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="gb-sidebar-nav">
          <div className="gb-nav-label">Workspace</div>
          {NAV_ITEMS.slice(0, 6).map(({ to, label, icon: Icon, end, showCount }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => `gb-nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} strokeWidth={2} />
              <span className="text-truncate">{label}</span>
              {showCount && <span className="gb-nav-badge">{stats.total}</span>}
            </NavLink>
          ))}

          <div className="gb-nav-label mt-3">System</div>
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) => `gb-nav-link ${isActive ? 'active' : ''}`}
          >
            <Settings size={18} strokeWidth={2} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="gb-sidebar-footer">
          <div className="gb-sidebar-note">
            <div className="d-flex align-items-center gap-2 text-white fw-semibold mb-1">
              <ShieldCheck size={15} className="text-info" />
              <span>Local Demo Storage</span>
            </div>
            <span>
              Frontend-only workspace. Records persist in browser LocalStorage using sample data.
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
