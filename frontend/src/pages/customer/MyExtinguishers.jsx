import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Flame, Wrench, Boxes } from 'lucide-react';
import { extinguishersApi, maintenanceApi, inventoryApi } from '../../api/endpoints';
import { formatDate, daysUntil, errorMessage } from '../../utils/format';
import { PageHeader, Card, PageLoader, EmptyState, Spinner, Badge } from '../../components/ui/Primitives';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';

export default function MyExtinguishers() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reqItem, setReqItem] = useState(null);
  const [reqForm, setReqForm] = useState({ requestType: 'INSPECTION', description: '', preferredDate: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Available stock is visible to every customer (read-only catalog).
    inventoryApi.list({ availableOnly: 'true', limit: 100 }).then((r) => setAvailable(r.data || [])).catch(() => {});
    if (!user?.customerId) {
      setLoading(false);
      return;
    }
    extinguishersApi.byCustomer(user.customerId).then(setItems).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  const submitRequest = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await maintenanceApi.createRequest({
        ...reqForm,
        customerId: user.customerId,
        extinguisherId: reqItem.id,
        extinguisherSerial: reqItem.serialNumber,
      });
      toast.success('Maintenance request submitted');
      setReqItem(null);
      setReqForm({ requestType: 'INSPECTION', description: '', preferredDate: '' });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader title="My Extinguishers" subtitle="Your registered units and expiry status" />

      <h3 className="mb-3 text-sm font-semibold text-slate-500 dark:text-slate-400">Extinguishers you bought</h3>
      {items.length === 0 ? (
        <Card><EmptyState title="No extinguishers linked" message="Contact your provider to link your units." icon={Flame} /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((e) => {
            const d = daysUntil(e.expiryDate);
            return (
              <Card key={e.id} className="flex flex-col">
                <div className="mb-3 flex items-start justify-between">
                  <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-900/30"><Flame className="h-5 w-5" /></div>
                  <StatusBadge status={e.status} />
                </div>
                <p className="font-mono text-sm font-bold">{e.serialNumber}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{e.type} · {e.capacity}</p>
                <p className="mt-2 text-xs text-slate-400">
                  Expires {formatDate(e.expiryDate)} · <span className={d < 0 ? 'text-red-500' : d <= 30 ? 'text-amber-500' : ''}>{d < 0 ? `${Math.abs(d)}d ago` : `in ${d}d`}</span>
                </p>
                <div className="mt-4">
                  <button className="btn-primary w-full text-xs" onClick={() => setReqItem(e)}>
                    <Wrench className="h-4 w-4" /> Request maintenance
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Available stock catalog — read-only; customers contact the provider to buy. */}
      <div className="mt-8 mb-3 flex items-center gap-2">
        <Boxes className="h-4 w-4 text-brand-600" />
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Available extinguishers</h3>
      </div>
      {available.length === 0 ? (
        <Card><EmptyState title="No stock available" icon={Boxes} /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {available.map((s) => (
            <Card key={s.id} className="flex flex-col">
              <div className="mb-3 flex items-start justify-between">
                <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600 dark:bg-slate-800"><Boxes className="h-5 w-5" /></div>
                <Badge className={s.quantityAvailable > 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'}>
                  {s.quantityAvailable > 0 ? `${s.quantityAvailable} available` : 'Out of stock'}
                </Badge>
              </div>
              <p className="text-sm font-bold">{s.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{s.type} · {s.capacity}</p>
              <p className="mt-2 text-xs text-slate-400">
                {s.unitPrice != null ? `$${Number(s.unitPrice).toFixed(2)} / unit` : 'Contact us for pricing'}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!reqItem}
        onClose={() => setReqItem(null)}
        title={`Request maintenance — ${reqItem?.serialNumber || ''}`}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setReqItem(null)}>Cancel</button>
            <button className="btn-primary" onClick={submitRequest} disabled={saving}>{saving ? <Spinner /> : 'Submit'}</button>
          </>
        }
      >
        <form onSubmit={submitRequest} className="space-y-3">
          <div>
            <label className="label">Type</label>
            <select className="input" value={reqForm.requestType} onChange={(e) => setReqForm({ ...reqForm, requestType: e.target.value })}>
              {['INSPECTION', 'RECHARGE', 'REPLACEMENT', 'REPAIR'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Preferred date</label>
            <input type="date" className="input" value={reqForm.preferredDate} onChange={(e) => setReqForm({ ...reqForm, preferredDate: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={reqForm.description} onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
