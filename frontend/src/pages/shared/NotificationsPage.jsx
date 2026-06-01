import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, Send, RefreshCw } from 'lucide-react';
import { notificationsApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import { formatDateTime, errorMessage } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge, StatCard, Spinner } from '../../components/ui/Primitives';
import Modal from '../../components/ui/Modal';

const STATUS_STYLE = {
  SENT: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  OPENED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  IGNORED: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  FAILED: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  // Staff (admin + employee) view the full notification log — including messages
  // they send to customers. `mine` only returns rows addressed to the viewer, so
  // it would hide everything a staff member sends out.
  const list = usePaginatedList(notificationsApi.listAll);
  const [stats, setStats] = useState(null);
  const [triggering, setTriggering] = useState(false);

  const [sendOpen, setSendOpen] = useState(false);
  const [form, setForm] = useState({ to: '', subject: '', body: '', channels: ['EMAIL', 'IN_APP'] });

  useEffect(() => {
    notificationsApi.stats().then(setStats).catch(() => {});
  }, []);

  const trigger = async () => {
    setTriggering(true);
    try {
      const r = await notificationsApi.triggerReminders();
      toast.success(`Reminder sweep: ${r.sent} sent`);
      list.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setTriggering(false);
    }
  };

  const send = async (e) => {
    e.preventDefault();
    try {
      await notificationsApi.send(form);
      toast.success('Notification sent');
      setSendOpen(false);
      list.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={isAdmin ? 'All notifications, delivery tracking and reminders' : 'Send and review notifications'}
        actions={
          <>
            <button className="btn-ghost" onClick={trigger} disabled={triggering}>
              {triggering ? <Spinner /> : <RefreshCw className="h-4 w-4" />} Run reminders
            </button>
            <button className="btn-primary" onClick={() => setSendOpen(true)}>
              <Send className="h-4 w-4" /> Send
            </button>
          </>
        }
      />

      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total sent" value={stats.total} icon={Bell} />
          <StatCard label="Opened" value={stats.byStatus?.OPENED || 0} accent="text-emerald-600" icon={Bell} />
          <StatCard label="Ignored" value={stats.byStatus?.IGNORED || 0} accent="text-amber-600" icon={Bell} />
          <StatCard label="Failed" value={stats.byStatus?.FAILED || 0} accent="text-red-600" icon={Bell} />
        </div>
      )}

      <Card>
        {list.loading ? (
          <TableSkeleton cols={4} />
        ) : list.items.length === 0 ? (
          <EmptyState title="No notifications" icon={Bell} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Subject</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Channel</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Sent</th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((n) => (
                  <tr key={n.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3">
                      <p className="font-medium">{n.subject}</p>
                      <p className="line-clamp-1 text-xs text-slate-400">{n.body}</p>
                    </td>
                    <td className="py-3"><span className="text-xs">{n.type}</span></td>
                    <td className="py-3"><span className="text-xs">{n.channel}</span></td>
                    <td className="py-3"><Badge className={STATUS_STYLE[n.status]}>{n.status}</Badge></td>
                    <td className="py-3 text-xs text-slate-400">{formatDateTime(n.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={list.meta} onPage={list.setPage} />
      </Card>

      <Modal
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        title="Send notification"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setSendOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={send}>Send</button>
          </>
        }
      >
        <form onSubmit={send} className="space-y-3">
          <div>
            <label className="label">Recipient email (optional)</label>
            <input type="email" className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
          </div>
          <div>
            <label className="label">Subject</label>
            <input className="input" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </div>
          <div>
            <label className="label">Message</label>
            <textarea className="input" rows={4} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </div>
          <div>
            <label className="label">Channels</label>
            <div className="flex gap-3 text-sm">
              {['EMAIL', 'SMS', 'IN_APP'].map((ch) => (
                <label key={ch} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.channels.includes(ch)}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        channels: e.target.checked ? [...f.channels, ch] : f.channels.filter((c) => c !== ch),
                      }))
                    }
                  />
                  {ch}
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
