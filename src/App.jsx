import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BuyerProvider } from './context/BuyerContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import FindBuyers from './pages/FindBuyers';
import ApiExport from './pages/ApiExport';
import ManualResearch from './pages/ManualResearch';
import BuyerDatabase from './pages/BuyerDatabase';
import ExportReports from './pages/ExportReports';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BuyerProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/find-buyers" element={<FindBuyers />} />
            <Route path="/api-export" element={<ApiExport />} />
            <Route path="/manual-research" element={<ManualResearch />} />
            <Route path="/buyer-database" element={<BuyerDatabase />} />
            <Route path="/export-reports" element={<ExportReports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </BuyerProvider>
  );
}
