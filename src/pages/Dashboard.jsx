import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Users,
  CheckCircle2,
  Clock3,
  Globe2,
  CloudDownload,
  FilePenLine,
  ArrowRight,
  Trash2,
  FileSpreadsheet,
  Eye,
  Plus,
} from 'lucide-react';
import { useBuyers } from '../context/BuyerContext';
import StatCard from '../components/StatCard';
import DemoBanner from '../components/DemoBanner';
import EmptyState from '../components/EmptyState';
import BuyerDetailModal from '../components/BuyerDetailModal';
import ConfirmModal from '../components/ConfirmModal';
import { SourceBadge, VerificationBadge } from '../components/StatusBadge';
import {
  formatDate,
  formatMonthLabel,
  formatRelativeTime,
  getMonthKey,
} from '../utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const PALETTE = [
  '#2563eb',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#64748b',
];

const ACTIVITY_STYLE = {
  import: { Icon: CloudDownload, bg: '#eff6ff', color: '#2563eb' },
  manual: { Icon: FilePenLine, bg: '#f0f9ff', color: '#0284c7' },
  verify: { Icon: CheckCircle2, bg: '#ecfdf5', color: '#059669' },
  edit: { Icon: FilePenLine, bg: '#fffbeb', color: '#d97706' },
  delete: { Icon: Trash2, bg: '#fef2f2', color: '#dc2626' },
  export: { Icon: FileSpreadsheet, bg: '#ecfdf5', color: '#059669' },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { buyers, activities, stats, deleteBuyer, addToast } = useBuyers();
  const [viewingBuyer, setViewingBuyer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const countryChartData = useMemo(() => {
    const counts = {};
    buyers.forEach((b) => {
      const key = b.country || 'Unknown';
      counts[key] = (counts[key] || 0) + 1;
    });
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      labels: sorted.map(([country]) => country),
      datasets: [
        {
          label: 'Buyers',
          data: sorted.map(([, count]) => count),
          backgroundColor: '#2563eb',
          hoverBackgroundColor: '#1d4ed8',
          borderRadius: 6,
          maxBarThickness: 38,
        },
      ],
    };
  }, [buyers]);

  const industryChartData = useMemo(() => {
    const counts = {};
    buyers.forEach((b) => {
      const key = b.industry || 'Other';
      counts[key] = (counts[key] || 0) + 1;
    });
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);

    return {
      labels: sorted.map(([ind]) => ind),
      datasets: [
        {
          label: 'Buyers',
          data: sorted.map(([, count]) => count),
          backgroundColor: PALETTE,
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    };
  }, [buyers]);

  const sourceChartData = useMemo(() => {
    return {
      labels: ['API Imported', 'Manual Research'],
      datasets: [
        {
          data: [stats.apiCount, stats.manualCount],
          backgroundColor: ['#2563eb', '#0ea5e9'],
          hoverBackgroundColor: ['#1d4ed8', '#0284c7'],
          borderColor: '#ffffff',
          borderWidth: 3,
        },
      ],
    };
  }, [stats.apiCount, stats.manualCount]);

  const monthlyChartData = useMemo(() => {
    const counts = {};
    buyers.forEach((b) => {
      const key = getMonthKey(b.createdAt);
      if (key) counts[key] = (counts[key] || 0) + 1;
    });

    // Ensure at least a 6-month continuous window ending at the latest month or current month
    const existingKeys = Object.keys(counts).sort();
    const anchor = existingKeys.length > 0 ? existingKeys[existingKeys.length - 1] : null;
    const anchorDate = anchor
      ? new Date(Number(anchor.split('-')[0]), Number(anchor.split('-')[1]) - 1, 1)
      : new Date();

    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(anchorDate.getFullYear(), anchorDate.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push(key);
    }

    return {
      labels: months.map(formatMonthLabel),
      datasets: [
        {
          label: 'Buyers Added',
          data: months.map((m) => counts[m] || 0),
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.12)',
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#2563eb',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.35,
        },
      ],
    };
  }, [buyers]);

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#0f1c2e', padding: 10, cornerRadius: 8 },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 11 } } },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, precision: 0, color: '#64748b' },
        grid: { color: '#f1f5f9' },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 11, boxHeight: 11, padding: 12, font: { size: 11 }, color: '#334155' },
      },
      tooltip: { backgroundColor: '#0f1c2e', padding: 10, cornerRadius: 8 },
    },
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#0f1c2e', padding: 10, cornerRadius: 8 },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#475569' } },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, precision: 0, color: '#64748b' },
        grid: { color: '#f1f5f9' },
      },
    },
  };

  const recentBuyers = useMemo(
    () => [...buyers].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6),
    [buyers]
  );

  const verifiedPct = stats.total ? Math.round((stats.verified / stats.total) * 100) : 0;

  return (
    <div>
      <DemoBanner />

      {/* Top quick actions */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-bold text-dark mb-0">Analytics Overview</h2>
          <p className="text-muted small mb-0">
            Real-time metrics synced directly with your Buyer Database in LocalStorage
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 bg-white"
            onClick={() => navigate('/api-export')}
          >
            <CloudDownload size={15} />
            Sample API Import
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
            onClick={() => navigate('/manual-research')}
          >
            <Plus size={15} />
            Add Manual Buyer
          </button>
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            label="Total Buyers"
            value={stats.total}
            meta="Saved in database"
            icon={Users}
            iconBg="#eff6ff"
            iconColor="#2563eb"
            onClick={() => navigate('/buyer-database')}
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            label="Verified Buyers"
            value={stats.verified}
            meta={`${verifiedPct}% demo verified`}
            icon={CheckCircle2}
            iconBg="#ecfdf5"
            iconColor="#059669"
            onClick={() => navigate('/buyer-database?status=Verified%20(Demo)')}
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            label="Pending Verification"
            value={stats.pending}
            meta="Needs BDM review"
            icon={Clock3}
            iconBg="#fffbeb"
            iconColor="#d97706"
            onClick={() => navigate('/buyer-database?status=Pending%20Verification')}
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            label="Countries Covered"
            value={stats.countries}
            meta="International reach"
            icon={Globe2}
            iconBg="#f5f3ff"
            iconColor="#7c3aed"
            onClick={() => navigate('/find-buyers')}
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            label="API-Imported"
            value={stats.apiCount}
            meta="Sample adapter imports"
            icon={CloudDownload}
            iconBg="#eff6ff"
            iconColor="#1d4ed8"
            onClick={() => navigate('/buyer-database?source=API')}
          />
        </div>
        <div className="col-6 col-md-4 col-xl-2">
          <StatCard
            label="Manually Added"
            value={stats.manualCount}
            meta="BDM research entries"
            icon={FilePenLine}
            iconBg="#f0f9ff"
            iconColor="#0284c7"
            onClick={() => navigate('/buyer-database?source=Manual')}
          />
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title">Buyers by Country</h3>
                <p className="gb-card-subtitle">Top international markets represented in saved records</p>
              </div>
              <span className="gb-pill gb-pill-neutral">{stats.countries} Countries</span>
            </div>
            <div className="gb-card-body">
              {buyers.length > 0 ? (
                <div className="gb-chart-wrap">
                  <Bar data={countryChartData} options={barOptions} />
                </div>
              ) : (
                <EmptyState
                  icon={Globe2}
                  title="No country data yet"
                  description="Add or import buyer records to populate country distribution analytics."
                />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title">Buyers by Industry</h3>
                <p className="gb-card-subtitle">Sector breakdown across recruitment buyers</p>
              </div>
            </div>
            <div className="gb-card-body">
              {buyers.length > 0 ? (
                <div className="gb-chart-wrap">
                  <Doughnut data={industryChartData} options={doughnutOptions} />
                </div>
              ) : (
                <EmptyState
                  icon={Users}
                  title="No industry breakdown yet"
                  description="Saved buyers will appear segmented by industry here."
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title">API vs Manual Data Collection</h3>
                <p className="gb-card-subtitle">Comparison of automated sample imports vs manual entry</p>
              </div>
            </div>
            <div className="gb-card-body">
              {buyers.length > 0 ? (
                <>
                  <div className="gb-chart-wrap" style={{ height: 225 }}>
                    <Doughnut data={sourceChartData} options={doughnutOptions} />
                  </div>
                  <div className="row g-2 mt-2 pt-2 border-top text-center">
                    <div className="col-6">
                      <div className="fw-bold text-primary fs-5">{stats.apiCount}</div>
                      <div className="text-muted small">
                        API ({stats.total ? Math.round((stats.apiCount / stats.total) * 100) : 0}%)
                      </div>
                    </div>
                    <div className="col-6 border-start">
                      <div className="fw-bold text-info fs-5">{stats.manualCount}</div>
                      <div className="text-muted small">
                        Manual ({stats.total ? Math.round((stats.manualCount / stats.total) * 100) : 0}%)
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={CloudDownload}
                  title="No collection metrics"
                  description="Import via API Export or add records via Manual Research."
                />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title">Monthly Buyer Additions</h3>
                <p className="gb-card-subtitle">6-month trend of newly recorded buyer accounts</p>
              </div>
              <span className="gb-pill gb-pill-primary">Last 6 Months</span>
            </div>
            <div className="gb-card-body">
              {buyers.length > 0 ? (
                <div className="gb-chart-wrap">
                  <Line data={monthlyChartData} options={lineOptions} />
                </div>
              ) : (
                <EmptyState
                  icon={Clock3}
                  title="No timeline data yet"
                  description="New additions will automatically update this monthly chart."
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Buyers Table & Recent Activity */}
      <div className="row g-3">
        <div className="col-xl-8">
          <div className="gb-card h-100 overflow-hidden">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title">Recent Buyers</h3>
                <p className="gb-card-subtitle">Latest buyer records added or imported</p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none fw-semibold d-inline-flex align-items-center gap-1 p-0"
                onClick={() => navigate('/buyer-database')}
              >
                View all <ArrowRight size={14} />
              </button>
            </div>
            {recentBuyers.length > 0 ? (
              <div className="table-responsive">
                <table className="table gb-table align-middle">
                  <thead>
                    <tr>
                      <th>Company</th>
                      <th>Country</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th className="text-end">Added</th>
                      <th className="text-end">View</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBuyers.map((buyer) => (
                      <tr key={buyer.id}>
                        <td>
                          <div className="fw-semibold text-dark">{buyer.companyName}</div>
                          <div className="text-muted small">{buyer.industry}</div>
                        </td>
                        <td className="text-nowrap">{buyer.country}</td>
                        <td>
                          <SourceBadge source={buyer.source} />
                        </td>
                        <td>
                          <VerificationBadge status={buyer.verificationStatus} />
                        </td>
                        <td className="text-end text-muted small text-nowrap">
                          {formatDate(buyer.createdAt)}
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-light border gb-icon-btn"
                            title="View details"
                            onClick={() => setViewingBuyer(buyer)}
                          >
                            <Eye size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="No buyer records yet"
                description="Use Find Buyers, API Export, or Manual Research to add your first buyer."
                action={
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => navigate('/manual-research')}
                  >
                    Add Buyer
                  </button>
                }
              />
            )}
          </div>
        </div>

        <div className="col-xl-4">
          <div className="gb-card h-100">
            <div className="gb-card-header">
              <div>
                <h3 className="gb-card-title">Recent Activity</h3>
                <p className="gb-card-subtitle">Imports, edits, and verification changes</p>
              </div>
            </div>
            <div className="gb-card-body">
              {activities.length > 0 ? (
                activities.slice(0, 7).map((item) => {
                  const style = ACTIVITY_STYLE[item.type] || ACTIVITY_STYLE.import;
                  const Icon = style.Icon;
                  return (
                    <div key={item.id} className="gb-activity-item">
                      <div
                        className="gb-activity-dot"
                        style={{ backgroundColor: style.bg, color: style.color }}
                      >
                        <Icon size={15} />
                      </div>
                      <div className="gb-min-w-0 flex-grow-1">
                        <div className="d-flex justify-content-between align-items-baseline gap-2">
                          <span className="fw-semibold text-dark small text-truncate">
                            {item.title}
                          </span>
                          <span className="text-muted text-nowrap" style={{ fontSize: '0.7rem' }}>
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </div>
                        <div className="text-muted small gb-truncate-2">{item.description}</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  icon={Clock3}
                  title="No recent activity"
                  description="Actions you perform across the dashboard will be logged here."
                />
              )}
            </div>
          </div>
        </div>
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
        message={`Are you sure you want to permanently remove "${deleteTarget?.companyName}" from your Buyer Database?`}
        confirmLabel="Delete Buyer"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteBuyer(deleteTarget.id);
            addToast(`Deleted "${deleteTarget.companyName}".`, 'warning');
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
