import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, ClipboardCheck, Flame } from 'lucide-react';
import { extinguishersApi, customersApi, inventoryApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { EXT_STATUS } from '../../utils/constants';
import { formatDate, daysUntil, errorMessage } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Spinner } from '../../components/ui/Primitives';
import StatusBadge from '../../components/ui/StatusBadge';
import SearchBar from '../../components/ui/SearchBar';
import Modal from '../../components/ui/Modal';

const emptyForm = {
  serialNumber: '',
  type: 'CO2',
  capacity: '',
  manufacturer: '',
  purchaseDate: '',
  expiryDate: '',
  customerId: '',
  inventoryItemId: '', // set when buying from stock
};

const TYPES = ['CO2', 'Dry Powder', 'Foam', 'Water', 'Wet Chemical'];

export default function ExtinguishersPage() {
  const { items, meta, loading, setPage, setSearch, setFilter, reload, params } = usePaginatedList(extinguishersApi.list);
  const [customers, setCustomers] = useState([]);
  const [stock, setStock] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [inspectItem, setInspectItem] = useState(null);
  const [inspectForm, setInspectForm] = useState({ inspectionDate: '', notes: '', nextExpiryDate: '' });

  const loadStock = () =>
    inventoryApi.list({ availableOnly: 'true', limit: 100 }).then((r) => setStock(r.data || [])).catch(() => {});

  useEffect(() => {
    customersApi.list({ limit: 100 }).then((r) => setCustomers(r.data || [])).catch(() => {});
    loadStock();
  }, []);

  // Picking a stock item prefills type/capacity/manufacturer and links it so
  // registering the unit decrements that item's available quantity.
  const pickStock = (inventoryItemId) => {
    const item = stock.find((s) => s.id === inventoryItemId);
    if (!item) {
      setForm((f) => ({ ...f, inventoryItemId: '' }));
      return;
    }
    setForm((f) => ({
      ...f,
      inventoryItemId,
      type: item.type,
      capacity: item.capacity,
      manufacturer: item.manufacturer || '',
    }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };
  const openEdit = (ext) => {
    setEditing(ext);
    setForm({
      serialNumber: ext.serialNumber,
      type: ext.type,
      capacity: ext.capacity,
      manufacturer: ext.manufacturer || '',
      purchaseDate: ext.purchaseDate?.slice(0, 10) || '',
      expiryDate: ext.expiryDate?.slice(0, 10) || '',
      customerId: ext.customerId,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const customer = customers.find((c) => c.id === form.customerId);
      const payload = {
        ...form,
        customerName: customer?.fullName || customer?.companyName,
        // Empty string isn't a valid UUID — send null when not buying from stock.
        inventoryItemId: form.inventoryItemId || null,
      };
      if (editing) {
        await extinguishersApi.update(editing.id, payload);
        toast.success('Extinguisher updated');
      } else {
        await extinguishersApi.create(payload);
        toast.success(payload.inventoryItemId ? 'Sold from stock & registered' : 'Extinguisher registered');
        loadStock(); // reflect the decremented quantity
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (ext, status) => {
    try {
      await extinguishersApi.changeStatus(ext.id, status);
      toast.success(`Marked ${status}`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const submitInspection = async (e) => {
    e.preventDefault();
    try {
      await extinguishersApi.recordInspection(inspectItem.id, {
        inspectionDate: inspectForm.inspectionDate || new Date().toISOString().slice(0, 10),
        notes: inspectForm.notes,
        nextExpiryDate: inspectForm.nextExpiryDate || null,
      });
      toast.success('Inspection recorded');
      setInspectItem(null);
      setInspectForm({ inspectionDate: '', notes: '', nextExpiryDate: '' });
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Extinguishers"
        subtitle="Registry, expiry tracking and inspections"
        actions={
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Register
          </button>
        }
      />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar onSearch={setSearch} placeholder="Search serial, type, manufacturer…" />
          <select
            className="input sm:w-48"
            value={params.status || ''}
            onChange={(e) => setFilter({ status: e.target.value || undefined })}
          >
            <option value="">All statuses</option>
            {Object.values(EXT_STATUS).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <TableSkeleton cols={6} />
        ) : items.length === 0 ? (
          <EmptyState title="No extinguishers" message="Register your first extinguisher." icon={Flame} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Serial</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Expiry</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((ext) => {
                  const d = daysUntil(ext.expiryDate);
                  return (
                    <tr key={ext.id} className="border-b border-slate-50 dark:border-slate-800/60">
                      <td className="py-3 font-mono text-xs font-semibold">{ext.serialNumber}</td>
                      <td className="py-3">{ext.type} · {ext.capacity}</td>
                      <td className="py-3">{ext.customerName || '—'}</td>
                      <td className="py-3">
                        {formatDate(ext.expiryDate)}
                        <span className={`ml-1 text-xs ${d < 0 ? 'text-red-500' : d <= 30 ? 'text-amber-500' : 'text-slate-400'}`}>
                          ({d < 0 ? `${Math.abs(d)}d ago` : `${d}d`})
                        </span>
                      </td>
                      <td className="py-3"><StatusBadge status={ext.status} /></td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setInspectItem(ext)} className="rounded-lg p-2 text-emerald-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Record inspection">
                            <ClipboardCheck className="h-4 w-4" />
                          </button>
                          <button onClick={() => openEdit(ext)} className="rounded-lg p-2 text-sky-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Edit">
                            <Pencil className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>

      {/* Register / edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit extinguisher' : 'Register extinguisher'}
        size="lg"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? <Spinner /> : editing ? 'Save' : 'Register'}
            </button>
          </>
        }
      >
        <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {!editing && (
            <div className="sm:col-span-2 rounded-xl bg-brand-50 p-3 dark:bg-brand-900/10">
              <label className="label">Buy from stock (optional)</label>
              <select className="input" value={form.inventoryItemId} onChange={(e) => pickStock(e.target.value)}>
                <option value="">Manual entry (don't reduce stock)</option>
                {stock.map((s) => (
                  <option key={s.id} value={s.id} disabled={s.quantityAvailable <= 0}>
                    {s.name} — {s.quantityAvailable} in stock{s.quantityAvailable <= 0 ? ' (out of stock)' : ''}
                  </option>
                ))}
              </select>
              {form.inventoryItemId && (
                <p className="mt-1 text-xs text-brand-700 dark:text-brand-300">
                  Registering this unit will reduce the selected stock by 1.
                </p>
              )}
            </div>
          )}
          <div>
            <label className="label">Serial number</label>
            <input className="input" required value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Capacity</label>
            <input className="input" required placeholder="e.g. 6kg" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          </div>
          <div>
            <label className="label">Manufacturer</label>
            <input className="input" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          </div>
          <div>
            <label className="label">Purchase date</label>
            <input type="date" className="input" required value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
          </div>
          <div>
            <label className="label">Expiry date</label>
            <input type="date" className="input" required value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Customer</label>
            <select className="input" required value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">Select a customer…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.fullName} {c.companyName ? `· ${c.companyName}` : ''}</option>
              ))}
            </select>
          </div>
        </form>
        {editing && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="self-center text-xs text-slate-400">Quick status:</span>
            {[EXT_STATUS.RENEWED, EXT_STATUS.REPLACED, EXT_STATUS.REPORTED].map((s) => (
              <button key={s} type="button" className="btn-ghost text-xs" onClick={() => changeStatus(editing, s)}>
                Mark {s}
              </button>
            ))}
          </div>
        )}
      </Modal>

      {/* Inspection modal */}
      <Modal
        open={!!inspectItem}
        onClose={() => setInspectItem(null)}
        title={`Record inspection — ${inspectItem?.serialNumber || ''}`}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setInspectItem(null)}>Cancel</button>
            <button className="btn-primary" onClick={submitInspection}>Save inspection</button>
          </>
        }
      >
        <form onSubmit={submitInspection} className="space-y-3">
          <div>
            <label className="label">Inspection date</label>
            <input type="date" className="input" value={inspectForm.inspectionDate} onChange={(e) => setInspectForm({ ...inspectForm, inspectionDate: e.target.value })} />
          </div>
          <div>
            <label className="label">New expiry date (optional — renews unit)</label>
            <input type="date" className="input" value={inspectForm.nextExpiryDate} onChange={(e) => setInspectForm({ ...inspectForm, nextExpiryDate: e.target.value })} />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={3} value={inspectForm.notes} onChange={(e) => setInspectForm({ ...inspectForm, notes: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
