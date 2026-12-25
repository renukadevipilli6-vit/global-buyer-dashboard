import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';
import ToastContainer from './ToastContainer';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="gb-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="gb-main">
        <TopNavbar onMenuClick={() => setMobileOpen(true)} />
        <main className="gb-content">
          <Outlet />
        </main>
        <footer className="px-4 py-3 border-top bg-white text-muted small d-flex flex-wrap justify-content-between gap-2">
          <span>
            <strong>Global Buyer Research &amp; Management Dashboard</strong> · Frontend-Only CRM Demo
          </span>
          <span>Sample data stored locally in browser LocalStorage</span>
        </footer>
      </div>
      <ToastContainer />
    </div>
  );
}
