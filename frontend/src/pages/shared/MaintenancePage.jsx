import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Wrench, CheckCircle2, CalendarPlus } from 'lucide-react';
import { maintenanceApi, extinguishersApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { formatDateTime, errorMessage } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge, Spinner } from '../../components/ui/Primitives';
import Modal from '../../components/ui/Modal';

const STATUS_STYLE = {
  SCHEDULED: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  IN_PROGRESS: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  COMPLETED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  CANCELLED: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  APPROVED: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  REJECTED: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

export default function MaintenancePage() {
  const records = usePaginatedList(maintenanceApi.listRecords);
  const [requests, setRequests] = useState([]);
  const [extinguishers, setExtinguishers] = useState([]);

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [form, setForm] = useState({ extinguisherId: '', type: 'INSPECTION', scheduledDate: '', technicianName: '' });
  const [saving, setSaving] = useState(false);

  const [completeItem, setCompleteItem] = useState(null);
  const [completeForm, setCompleteForm] = useState({ technicianNotes: '', outcome: '', newExpiryDate: '' });

  const loadRequests = () =>
    maintenanceApi.listRequests({ limit: 50 }).then((r) => setRequests(r.data || [])).catch(() => {});

  useEffect(() => {
    loadRequests();
    extinguishersApi.list({ limit: 100 }).then((r) => setExtinguishers(r.data || [])).catch(() => {});
  }, []);

  const schedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const ext = extinguishers.find((x) => x.id === form.extinguisherId);
      await maintenanceApi.schedule({
        ...form,
        extinguisherSerial: ext?.serialNumber,
        customerId: ext?.customerId,
      });
      toast.success('Maintenance scheduled');
      setScheduleOpen(false);
      records.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const complete = async (e) => {
    e.preventDefault();
    try {
      await maintenanceApi.complete(completeItem.id, {
        ...completeForm,
        newExpiryDate: completeForm.newExpiryDate || null,
      });
      toast.success('Maintenance completed');
      setCompleteItem(null);
      setCompleteForm({ technicianNotes: '', outcome: '', newExpiryDate: '' });
      records.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const updateRequest = async (id, status) => {
    try {
      await maintenanceApi.updateRequestStatus(id, status);
      toast.success(`Request ${status.toLowerCase()}`);
      loadRequests();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Maintenance & Inspections"
        subtitle="Schedule inspections, recharges and replacements"
        actions={
          <button className="btn-primary" onClick={() => setScheduleOpen(true)}>
            <CalendarPlus className="h-4 w-4" /> Schedule
          </button>
        }
      />

      {/* Pending customer requests */}
      {requests.filter((r) => r.status === 'PENDING').length > 0 && (
        <Card className="mb-6">
          <h3 className="mb-3 font-semibold">Pending requests</h3>
          <div className="space-y-2">
            {requests.filter((r) => r.status === 'PENDING').map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div>
                  <p className="text-sm font-medium">{r.requestType} · {r.extinguisherSerial || 'N/A'}</p>
                  <p className="text-xs text-slate-400">{r.description || 'No description'}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost text-xs" onClick={() => updateRequest(r.id, 'APPROVED')}>Approve</button>
                  <button className="btn-ghost text-xs text-red-500" onClick={() => updateRequest(r.id, 'REJECTED')}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h3 className="mb-4 font-semibold">Work orders</h3>
        {records.loading ? (
          <TableSkeleton cols={5} />
        ) : records.items.length === 0 ? (
          <EmptyState title="No maintenance records" message="Schedule an inspection to begin." icon={Wrench} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Extinguisher</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Scheduled</th>
                  <th className="pb-3 font-medium">Technician</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {records.items.map((r) => (
                  <tr key={r.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3 font-mono text-xs">{r.extinguisherSerial || r.extinguisherId?.slice(0, 8)}</td>
                    <td className="py-3">{r.type}</td>
                    <td className="py-3">{formatDateTime(r.scheduledDate)}</td>
                    <td className="py-3">{r.technicianName || '—'}</td>
                    <td className="py-3"><Badge className={STATUS_STYLE[r.status]}>{r.status}</Badge></td>
                    <td className="py-3 text-right">
                      {r.status !== 'COMPLETED' && r.status !== 'CANCELLED' && (
                        <button className="btn-ghost text-xs" onClick={() => setCompleteItem(r)}>
                          <CheckCircle2 className="h-4 w-4" /> Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={records.meta} onPage={records.setPage} />
      </Card>

      {/* Schedule modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule maintenance"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setScheduleOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={schedule} disabled={saving}>{saving ? <Spinner /> : 'Schedule'}</button>
          </>
        }
      >
        <form onSubmit={schedule} className="space-y-3">
          <div>
            <label className="label">Extinguisher</label>
            <select className="input" required value={form.extinguisherId} onChange={(e) => setForm({ ...form, extinguisherId: e.target.value })}>
              <option value="">Select…</option>
              {extinguishers.map((x) => <option key={x.id} value={x.id}>{x.serialNumber} · {x.type}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {['INSPECTION', 'RECHARGE', 'REPLACEMENT', 'REPAIR'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Scheduled date</label>
            <input type="datetime-local" className="input" required value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
          </div>
          <div>
            <label className="label">Technician name</label>
            <input className="input" value={form.technicianName} onChange={(e) => setForm({ ...form, technicianName: e.target.value })} />
          </div>
        </form>
      </Modal>

      {/* Complete modal */}
      <Modal
        open={!!completeItem}
        onClose={() => setCompleteItem(null)}
        title="Complete maintenance"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setCompleteItem(null)}>Cancel</button>
            <button className="btn-primary" onClick={complete}>Mark complete</button>
          </>
        }
      >
        <form onSubmit={complete} className="space-y-3">
          <div>
            <label className="label">Technician notes</label>
            <textarea className="input" rows={2} value={completeForm.technicianNotes} onChange={(e) => setCompleteForm({ ...completeForm, technicianNotes: e.target.value })} />
          </div>
          <div>
            <label className="label">Outcome</label>
            <input className="input" value={completeForm.outcome} onChange={(e) => setCompleteForm({ ...completeForm, outcome: e.target.value })} />
          </div>
          <div>
            <label className="label">New expiry date (for renewals)</label>
            <input type="date" className="input" value={completeForm.newExpiryDate} onChange={(e) => setCompleteForm({ ...completeForm, newExpiryDate: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
