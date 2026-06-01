import { useState } from 'react';
import toast from 'react-hot-toast';
import { ShieldAlert, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';
import { escalationsApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import { formatDate, errorMessage } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge, Spinner } from '../../components/ui/Primitives';
import Modal from '../../components/ui/Modal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const STATUS_STYLE = {
  OPEN: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  REPORTED: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  RESOLVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
};

export default function EscalationsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const { items, meta, loading, setPage, reload } = usePaginatedList(escalationsApi.list);
  const [scanning, setScanning] = useState(false);
  const [detail, setDetail] = useState(null);

  const scan = async () => {
    setScanning(true);
    try {
      const r = await escalationsApi.scan();
      toast.success(`Scan complete — ${r.created} new case(s)`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setScanning(false);
    }
  };

  const generateReport = async (kase) => {
    try {
      const updated = await escalationsApi.generateReport(kase.id);
      toast.success(`Police report ${updated.policeReportRef} generated`);
      reload();
      setDetail(updated);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const resolve = async (kase) => {
    try {
      await escalationsApi.updateStatus(kase.id, 'RESOLVED', 'Resolved by staff');
      toast.success('Case resolved');
      reload();
      setDetail(null);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Escalations"
        subtitle="Non-compliant customers and police reports"
        actions={
          <button className="btn-primary" onClick={scan} disabled={scanning}>
            {scanning ? <Spinner /> : <RefreshCw className="h-4 w-4" />} Run scan
          </button>
        }
      />

      <Card>
        {loading ? (
          <TableSkeleton cols={5} />
        ) : items.length === 0 ? (
          <EmptyState title="No escalation cases" message="Cases appear when customers ignore reminders." icon={ShieldAlert} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Case</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Ignored</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((k) => (
                  <tr key={k.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3 font-mono text-xs font-semibold">{k.caseNumber}</td>
                    <td className="py-3">{k.customerName || k.customerId?.slice(0, 8)}</td>
                    <td className="py-3">{k.ignoredCount}</td>
                    <td className="py-3"><Badge className={STATUS_STYLE[k.status]}>{k.status}</Badge></td>
                    <td className="py-3 text-right">
                      <button className="btn-ghost text-xs" onClick={() => setDetail(k)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Case ${detail?.caseNumber || ''}`} size="lg">
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Customer" value={detail.customerName || detail.customerId} />
              <Info label="Email" value={detail.customerEmail || '—'} />
              <Info label="Extinguisher" value={detail.extinguisherSerial || '—'} />
              <Info label="Ignored reminders" value={detail.ignoredCount} />
              <Info label="Status" value={detail.status} />
              <Info label="Report date" value={detail.reportDate ? formatDate(detail.reportDate) : '—'} />
            </div>
            <div>
              <p className="label">Reason</p>
              <p className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/50">{detail.reason}</p>
            </div>
            {detail.policeReportBody && (
              <div>
                <p className="label">Police report</p>
                <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-3 text-xs text-slate-100">{detail.policeReportBody}</pre>
              </div>
            )}
            {isAdmin && (
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button className="btn-ghost" onClick={() => generateReport(detail)}>
                  <FileText className="h-4 w-4" /> {detail.policeReportBody ? 'Regenerate' : 'Generate'} report
                </button>
                {detail.policeReportBody && (
                  <a className="btn-ghost" href={`${API_URL}/api/v1/escalations/${detail.id}/police-report/download`} target="_blank" rel="noreferrer">
                    Download
                  </a>
                )}
                {detail.status !== 'RESOLVED' && (
                  <button className="btn-primary" onClick={() => resolve(detail)}>
                    <CheckCircle2 className="h-4 w-4" /> Resolve
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
