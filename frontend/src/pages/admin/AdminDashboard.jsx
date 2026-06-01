import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Users, Flame, AlertTriangle } from 'lucide-react';
import { reportsApi } from '../../api/endpoints';
import { CHART_COLORS, EXT_STATUS_COLORS } from '../../utils/constants';
import { PageHeader, StatCard, Card, PageLoader, FadeIn } from '../../components/ui/Primitives';
import { useTheme } from '../../context/ThemeContext';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const grid = theme === 'dark' ? '#1e293b' : '#e2e8f0';

  useEffect(() => {
    reportsApi.dashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading analytics…" />;
  const cards = data?.cards || {};
  const charts = data?.charts || {};
  // Only chart statuses that actually have extinguishers, so the pie isn't a ring of empty legend swatches.
  const extinguisherStatus = (charts.extinguisherStatus || []).filter((s) => s.value > 0);

  return (
    <FadeIn>
      <PageHeader title="Admin Dashboard" subtitle="Company-wide fire safety analytics" />

      {/* Four core KPIs — the headline fire-safety numbers. */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Customers" value={cards.totalCustomers} icon={Users} />
        <StatCard label="Active Extinguishers" value={cards.activeExtinguishers} icon={Flame} accent="text-emerald-600" />
        <StatCard label="Expiring Soon" value={cards.expiringSoon} icon={AlertTriangle} accent="text-amber-600" />
        <StatCard label="Expired" value={cards.expiredExtinguishers} icon={Flame} accent="text-red-600" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Extinguisher Status</h3>
          {extinguisherStatus.length === 0 ? (
            <div className="flex h-[280px] items-center justify-center text-sm text-slate-400">
              No extinguisher data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={extinguisherStatus} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
                  {extinguisherStatus.map((s, i) => (
                    // Color by status — Active green, Expired red — falling back to the palette for any unknown status.
                    <Cell key={s.name} fill={EXT_STATUS_COLORS[s.name] || CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Customer Growth</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={charts.customerGrowth || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#e11d48" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Expiry Trend (next months)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.expiryTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Notifications by Status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={charts.notificationsByStatus || []}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </FadeIn>
  );
}
