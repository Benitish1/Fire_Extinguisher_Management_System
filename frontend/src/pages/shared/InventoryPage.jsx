import { useState } from 'react';
import toast from 'react-hot-toast';
import { Boxes, Plus, Pencil } from 'lucide-react';
import { inventoryApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { errorMessage } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge, Spinner } from '../../components/ui/Primitives';
import Modal from '../../components/ui/Modal';

const empty = { name: '', type: 'CO2', capacity: '', manufacturer: '', unitPrice: '', quantityAvailable: 0 };
const TYPES = ['CO2', 'Dry Powder', 'Foam', 'Water', 'Wet Chemical'];

function stockBadge(qty) {
  if (qty <= 0) return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300';
  if (qty <= 10) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300';
  return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300';
}

export default function InventoryPage() {
  const { items, meta, loading, setPage, reload } = usePaginatedList(inventoryApi.list, { limit: 20 });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };
  const openEdit = (it) => {
    setEditing(it);
    setForm({
      name: it.name,
      type: it.type,
      capacity: it.capacity,
      manufacturer: it.manufacturer || '',
      unitPrice: it.unitPrice ?? '',
      quantityAvailable: it.quantityAvailable,
    });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        unitPrice: form.unitPrice === '' ? null : Number(form.unitPrice),
        quantityAvailable: Number(form.quantityAvailable),
      };
      if (editing) {
        await inventoryApi.update(editing.id, payload);
        toast.success('Stock updated');
      } else {
        await inventoryApi.create(payload);
        toast.success('Stock item added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const totalUnits = items.reduce((sum, it) => sum + (it.quantityAvailable || 0), 0);

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle={`Available extinguisher stock — ${totalUnits} unit(s) in stock`}
        actions={
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add stock
          </button>
        }
      />

      <Card>
        {loading ? (
          <TableSkeleton cols={5} />
        ) : items.length === 0 ? (
          <EmptyState title="No stock yet" message="Add extinguisher stock to start selling." icon={Boxes} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Item</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Unit price</th>
                  <th className="pb-3 font-medium">Available</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3">
                      <p className="font-semibold">{it.name}</p>
                      <p className="text-xs text-slate-400">{it.manufacturer || '—'}</p>
                    </td>
                    <td className="py-3">{it.type} · {it.capacity}</td>
                    <td className="py-3">{it.unitPrice != null ? `$${Number(it.unitPrice).toFixed(2)}` : '—'}</td>
                    <td className="py-3">
                      <Badge className={stockBadge(it.quantityAvailable)}>
                        {it.quantityAvailable} in stock
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <button onClick={() => openEdit(it)} className="rounded-lg p-2 text-sky-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit stock item' : 'Add stock item'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Spinner /> : 'Save'}</button>
          </>
        }
      >
        <form onSubmit={save} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Name</label>
            <input className="input" required placeholder="6kg CO2 Extinguisher" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Capacity</label>
            <input className="input" required placeholder="6kg" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          </div>
          <div>
            <label className="label">Manufacturer</label>
            <input className="input" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          </div>
          <div>
            <label className="label">Unit price ($)</label>
            <input type="number" min="0" step="0.01" className="input" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} />
          </div>
          <div className="col-span-2">
            <label className="label">Quantity available</label>
            <input type="number" min="0" className="input" required value={form.quantityAvailable} onChange={(e) => setForm({ ...form, quantityAvailable: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
