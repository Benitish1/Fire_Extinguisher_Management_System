import toast from 'react-hot-toast';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { formatDateTime, errorMessage } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination } from '../../components/ui/Primitives';

export default function CustomerNotifications() {
  const { items, meta, loading, setPage, reload } = usePaginatedList(notificationsApi.mine, { limit: 15 });

  const markRead = async (id) => {
    try {
      await notificationsApi.markRead(id);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const markAll = async () => {
    await notificationsApi.markAllRead();
    toast.success('All marked read');
    reload();
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Your reminders and alerts"
        actions={<button className="btn-ghost" onClick={markAll}><CheckCheck className="h-4 w-4" /> Mark all read</button>}
      />
      <Card>
        {loading ? (
          <TableSkeleton cols={2} />
        ) : items.length === 0 ? (
          <EmptyState title="No notifications" message="You're all caught up." icon={Bell} />
        ) : (
          <div className="space-y-2">
            {items.map((n) => (
              <button
                key={n.id}
                onClick={() => !n.isRead && markRead(n.id)}
                className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                  n.isRead ? 'bg-slate-50 dark:bg-slate-800/40' : 'bg-brand-50 dark:bg-brand-900/15'
                }`}
              >
                <div className="mt-0.5 rounded-lg bg-white p-2 text-brand-600 shadow-soft dark:bg-slate-900">
                  <Bell className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{n.subject}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{n.body}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.isRead && <span className="mt-1 h-2 w-2 rounded-full bg-brand-500" />}
              </button>
            ))}
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>
    </div>
  );
}
