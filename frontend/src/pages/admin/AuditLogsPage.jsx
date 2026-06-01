import { ScrollText } from 'lucide-react';
import { usersApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { formatDateTime } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge } from '../../components/ui/Primitives';

export default function AuditLogsPage() {
  const { items, meta, loading, setPage } = usePaginatedList(usersApi.auditLogs, { limit: 20 });

  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Security & account activity trail" />
      <Card>
        {loading ? (
          <TableSkeleton cols={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No audit entries" icon={ScrollText} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Action</th>
                  <th className="pb-3 font-medium">Actor</th>
                  <th className="pb-3 font-medium">IP</th>
                  <th className="pb-3 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => (
                  <tr key={log.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3"><Badge className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{log.action}</Badge></td>
                    <td className="py-3">{log.actorEmail || '—'}</td>
                    <td className="py-3 text-xs text-slate-400">{log.ip || '—'}</td>
                    <td className="py-3 text-xs text-slate-400">{formatDateTime(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>
    </div>
  );
}
