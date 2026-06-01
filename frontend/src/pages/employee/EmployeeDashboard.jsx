import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, AlertTriangle, ShieldAlert, Users, ClipboardCheck, Bell } from 'lucide-react';
import { extinguishersApi, escalationsApi } from '../../api/endpoints';
import { EXT_STATUS } from '../../utils/constants';
import { PageHeader, StatCard, Card, FadeIn, PageLoader } from '../../components/ui/Primitives';
import { useAuth } from '../../context/AuthContext';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [esc, setEsc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      extinguishersApi.summary().then(setSummary).catch(() => {}),
      escalationsApi.stats().then(setEsc).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const quickLinks = [
    { to: '/employee/customers', label: 'Register customer', icon: Users },
    { to: '/employee/extinguishers', label: 'Register extinguisher', icon: Flame },
    { to: '/employee/maintenance', label: 'Schedule inspection', icon: ClipboardCheck },
    { to: '/employee/notifications', label: 'Send notification', icon: Bell },
  ];

  return (
    <FadeIn>
      <PageHeader title={`Hello, ${user?.fullName?.split(' ')[0] || 'Officer'}`} subtitle="Your safety operations at a glance" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active" value={summary?.[EXT_STATUS.ACTIVE] || 0} icon={Flame} accent="text-emerald-600" />
        <StatCard label="Expiring Soon" value={summary?.[EXT_STATUS.EXPIRING_SOON] || 0} icon={AlertTriangle} accent="text-amber-600" />
        <StatCard label="Expired" value={summary?.[EXT_STATUS.EXPIRED] || 0} icon={Flame} accent="text-red-600" />
        <StatCard label="Open escalations" value={esc?.byStatus?.OPEN || 0} icon={ShieldAlert} accent="text-rose-600" />
      </div>

      <Card className="mt-6">
        <h3 className="mb-4 font-semibold">Quick actions</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickLinks.map((q) => (
            <Link key={q.to} to={q.to} className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-4 text-center transition hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-brand-900/10">
              <q.icon className="h-6 w-6 text-brand-600" />
              <span className="text-sm font-medium">{q.label}</span>
            </Link>
          ))}
        </div>
      </Card>
    </FadeIn>
  );
}
