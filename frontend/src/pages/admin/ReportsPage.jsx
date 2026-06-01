import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { FileDown, FileSpreadsheet, FileText } from 'lucide-react';
import { reportsApi } from '../../api/endpoints';
import { tokenStore } from '../../api/client';
import { PageHeader, Card, PageLoader, StatCard } from '../../components/ui/Primitives';
import { useTheme } from '../../context/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

/** Download a protected file by fetching with the bearer token. */
async function downloadFile(path, filename) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    headers: { Authorization: `Bearer ${tokenStore.access}` },
  });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const grid = theme === 'dark' ? '#1e293b' : '#e2e8f0';

  useEffect(() => {
    reportsApi.dashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  const charts = data?.charts || {};
  const inspections = data?.inspections || {};

  return (
    <div>
      <PageHeader
        title="Reports & Exports"
        subtitle="Generate compliance reports and export data"
        actions={
          <>
            <button className="btn-ghost" onClick={() => downloadFile('/reports/dashboard/pdf', 'fems-analytics.pdf')}>
              <FileText className="h-4 w-4" /> Analytics PDF
            </button>
            <button className="btn-ghost" onClick={() => downloadFile('/reports/exports/customers.csv', 'customers.csv')}>
              <FileSpreadsheet className="h-4 w-4" /> Customers CSV
            </button>
            <button className="btn-ghost" onClick={() => downloadFile('/reports/exports/extinguishers.csv', 'extinguishers.csv')}>
              <FileDown className="h-4 w-4" /> Extinguishers CSV
            </button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Inspections completed" value={inspections.completed} />
        <StatCard label="Inspections scheduled" value={inspections.scheduled} />
        <StatCard label="Total extinguishers" value={data?.cards?.totalExtinguishers} />
        <StatCard label="Escalations" value={data?.cards?.escalatedCustomers} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Renewal Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.renewalTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="mb-4 font-semibold">Monthly Registrations</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.monthlyRegistrations || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#e11d48" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
