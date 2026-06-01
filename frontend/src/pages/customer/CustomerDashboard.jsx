import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, AlertTriangle, CalendarClock, ShieldCheck, Wrench, Bell } from 'lucide-react';
import { extinguishersApi } from '../../api/endpoints';
import { EXT_STATUS } from '../../utils/constants';
import { formatDate, daysUntil } from '../../utils/format';
import { PageHeader, StatCard, Card, FadeIn, PageLoader, EmptyState } from '../../components/ui/Primitives';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.customerId) {
      setLoading(false);
      return;
    }
    extinguishersApi.byCustomer(user.customerId).then(setItems).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  if (loading) return <PageLoader />;

  const count = (status) => items.filter((e) => e.status === status).length;
  const upcoming = [...items]
    .filter((e) => e.expiryDate)
    .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
    .slice(0, 5);

  return (
    <FadeIn>
      <PageHeader title={`Welcome, ${user?.fullName?.split(' ')[0] || ''}`} subtitle="Your fire safety overview" />

      <Card className="mb-6">
        <h3 className="mb-4 font-semibold">Quick actions</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { to: '/customer/extinguishers', label: 'My Extinguishers', icon: Flame },
            { to: '/customer/maintenance', label: 'Request Maintenance', icon: Wrench },
            { to: '/customer/notifications', label: 'Notifications', icon: Bell },
          ].map((q) => (
            <Link
              key={q.to}
              to={q.to}
              className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-4 text-center transition hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-brand-900/10"
            >
              <q.icon className="h-6 w-6 text-brand-600" />
              <span className="text-xs font-medium">{q.label}</span>
            </Link>
          ))}
        </div>
      </Card>

      {!user?.customerId ? (
        <Card>
          <EmptyState
            title="No extinguishers linked yet"
            message="Your account isn't linked to a customer profile yet. Contact your fire-safety provider to link your purchased extinguishers."
            icon={Flame}
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total" value={items.length} icon={Flame} />
            <StatCard label="Active" value={count(EXT_STATUS.ACTIVE)} icon={ShieldCheck} accent="text-emerald-600" />
            <StatCard label="Expiring Soon" value={count(EXT_STATUS.EXPIRING_SOON)} icon={CalendarClock} accent="text-amber-600" />
            <StatCard label="Expired" value={count(EXT_STATUS.EXPIRED)} icon={AlertTriangle} accent="text-red-600" />
          </div>

          <Card className="mt-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">Upcoming expiries</h3>
              <Link to="/customer/extinguishers" className="text-sm font-medium text-brand-600 hover:underline">View all</Link>
            </div>
            {upcoming.length === 0 ? (
              <EmptyState title="No extinguishers" icon={Flame} />
            ) : (
              <div className="space-y-2">
                {upcoming.map((e) => {
                  const d = daysUntil(e.expiryDate);
                  return (
                    <div key={e.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                      <div>
                        <p className="font-mono text-xs font-semibold">{e.serialNumber}</p>
                        <p className="text-xs text-slate-400">{e.type} · expires {formatDate(e.expiryDate)} ({d}d)</p>
                      </div>
                      <StatusBadge status={e.status} />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}
    </FadeIn>
  );
}
