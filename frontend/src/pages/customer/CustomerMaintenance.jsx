import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { maintenanceApi } from '../../api/endpoints';
import { formatDateTime, errorMessage } from '../../utils/format';
import { PageHeader, Card, PageLoader, EmptyState, Badge } from '../../components/ui/Primitives';

export default function CustomerMaintenance() {
  const [requests, setRequests] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    Promise.all([
      maintenanceApi.listRequests({ limit: 50 }).then((r) => setRequests(r.data || [])),
      maintenanceApi.listRecords({ limit: 50 }).then((r) => setRecords(r.data || [])),
    ]).catch(() => {});

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const confirm = async (id) => {
    try {
      await maintenanceApi.confirm(id);
      toast.success('Appointment confirmed');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader title="Maintenance" subtitle="Your requests and scheduled appointments" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">My requests</h3>
          {requests.length === 0 ? (
            <EmptyState title="No requests" message="Request maintenance from My Extinguishers." icon={CalendarCheck} />
          ) : (
            <div className="space-y-2">
              {requests.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <div>
                    <p className="text-sm font-medium">{r.requestType} · {r.extinguisherSerial || 'N/A'}</p>
                    <p className="text-xs text-slate-400">{r.description || '—'}</p>
                  </div>
                  <Badge className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{r.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 font-semibold">Appointments</h3>
          {records.length === 0 ? (
            <EmptyState title="No appointments" icon={CalendarCheck} />
          ) : (
            <div className="space-y-2">
              {records.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                  <div>
                    <p className="text-sm font-medium">{r.type} · {r.extinguisherSerial}</p>
                    <p className="text-xs text-slate-400">{formatDateTime(r.scheduledDate)}</p>
                  </div>
                  {r.customerConfirmed ? (
                    <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Confirmed</Badge>
                  ) : (
                    <button className="btn-ghost text-xs" onClick={() => confirm(r.id)}>
                      <CheckCircle2 className="h-4 w-4" /> Confirm
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
