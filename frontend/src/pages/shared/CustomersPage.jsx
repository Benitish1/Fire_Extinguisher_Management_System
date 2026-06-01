import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, History, Building2, Flame, X } from 'lucide-react';
import { customersApi, extinguishersApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import { formatDate, errorMessage, formatDateTime } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge, Spinner } from '../../components/ui/Primitives';
import SearchBar from '../../components/ui/SearchBar';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import StatusBadge from '../../components/ui/StatusBadge';

const empty = { fullName: '', nationalId: '', phone: '', email: '', address: '', companyName: '' };

// A blank purchased-extinguisher row for the registration flow.
const emptyExt = () => ({ serialNumber: '', type: 'CO2', capacity: '', purchaseDate: '', expiryDate: '' });
const EXT_TYPES = ['CO2', 'Dry Powder', 'Foam', 'Water', 'Wet Chemical'];

export default function CustomersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const { items, meta, loading, setPage, setSearch, reload } = usePaginatedList(customersApi.list);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [extras, setExtras] = useState([]); // purchased extinguishers entered at registration
  const [saving, setSaving] = useState(false);
  const [historyFor, setHistoryFor] = useState(null);
  const [history, setHistory] = useState([]);
  const [extFor, setExtFor] = useState(null);
  const [exts, setExts] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setExtras([]);
    setModalOpen(true);
  };

  // Extinguisher-row helpers (registration flow only).
  const addExt = () => setExtras((rows) => [...rows, emptyExt()]);
  const removeExt = (i) => setExtras((rows) => rows.filter((_, idx) => idx !== i));
  const setExt = (i, patch) => setExtras((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const openEdit = (c) => {
    setEditing(c);
    setForm({
      fullName: c.fullName || '',
      nationalId: c.nationalId || '',
      phone: c.phone || '',
      email: c.email || '',
      address: c.address || '',
      companyName: c.companyName || '',
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await customersApi.update(editing.id, form);
        toast.success('Customer updated');
      } else {
        // 1) Create the customer, then 2) register each purchased extinguisher
        //    against it so expiry reminders can be sent to this customer.
        const customer = await customersApi.create(form);
        const valid = extras.filter((x) => x.serialNumber && x.capacity && x.purchaseDate && x.expiryDate);
        let extOk = 0;
        for (const x of valid) {
          try {
            await extinguishersApi.create({
              ...x,
              customerId: customer.id,
              customerName: customer.fullName || customer.companyName,
            });
            extOk += 1;
          } catch (extErr) {
            toast.error(`Extinguisher ${x.serialNumber}: ${errorMessage(extErr)}`);
          }
        }
        toast.success(
          extOk ? `Customer registered with ${extOk} extinguisher(s)` : 'Customer registered'
        );
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await customersApi.remove(deleteTarget.id);
      toast.success('Customer deleted');
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const openHistory = async (c) => {
    setHistoryFor(c);
    setHistory([]);
    try {
      const h = await customersApi.history(c.id);
      setHistory(h || []);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const openExtinguishers = async (c) => {
    setExtFor(c);
    setExts([]);
    try {
      const list = await extinguishersApi.byCustomer(c.id);
      setExts(list || []);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Manage registered customers and their details"
        actions={
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="h-4 w-4" /> Add customer
          </button>
        }
      />

      <Card>
        <div className="mb-4">
          <SearchBar onSearch={setSearch} placeholder="Search by name, email, company…" />
        </div>

        {loading ? (
          <TableSkeleton cols={5} />
        ) : items.length === 0 ? (
          <EmptyState title="No customers yet" message="Register your first customer to get started." icon={Building2} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Contact</th>
                  <th className="pb-3 font-medium">Company</th>
                  <th className="pb-3 font-medium">Registered</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3">
                      <p className="font-semibold">{c.fullName}</p>
                      <p className="text-xs text-slate-400">{c.nationalId}</p>
                    </td>
                    <td className="py-3">
                      <p>{c.email}</p>
                      <p className="text-xs text-slate-400">{c.phone}</p>
                    </td>
                    <td className="py-3">{c.companyName || '—'}</td>
                    <td className="py-3">{formatDate(c.registrationDate)}</td>
                    <td className="py-3">
                      {c.isCompliant === false ? (
                        <Badge className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">Non-compliant</Badge>
                      ) : (
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Compliant</Badge>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openExtinguishers(c)} className="rounded-lg p-2 text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Extinguishers">
                          <Flame className="h-4 w-4" />
                        </button>
                        <button onClick={() => openHistory(c)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" title="History">
                          <History className="h-4 w-4" />
                        </button>
                        <button onClick={() => openEdit(c)} className="rounded-lg p-2 text-sky-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </button>
                        {isAdmin && (
                          <button onClick={() => setDeleteTarget(c)} className="rounded-lg p-2 text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Delete">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination meta={meta} onPage={setPage} />
      </Card>

      {/* Create / edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit customer' : 'Register customer'}
        footer={
          <>
            <button className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? <Spinner /> : editing ? 'Save changes' : 'Register'}
            </button>
          </>
        }
      >
        <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Full name</label>
            <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label">National ID</label>
            <input className="input" required value={form.nationalId} onChange={(e) => setForm({ ...form, nationalId: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Company</label>
            <input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>

          {/* Purchased extinguishers — registration only. Linking them now lets the
              system send this customer expiry reminders. */}
          {!editing && (
            <div className="sm:col-span-2 mt-1 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <div className="mb-2 flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Flame className="h-4 w-4 text-brand-600" /> Purchased extinguishers
                  <span className="font-normal text-slate-400">(optional)</span>
                </p>
                <button type="button" className="btn-ghost text-xs" onClick={addExt}>
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>

              {extras.length === 0 ? (
                <p className="py-2 text-center text-xs text-slate-400">
                  Add extinguishers this customer bought so they get expiry reminders.
                </p>
              ) : (
                <div className="space-y-3">
                  {extras.map((x, i) => (
                    <div key={i} className="relative rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                      <button
                        type="button"
                        onClick={() => removeExt(i)}
                        className="absolute right-2 top-2 rounded p-1 text-slate-400 hover:text-red-500"
                        title="Remove"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="label text-xs">Serial number</label>
                          <input className="input" value={x.serialNumber} onChange={(e) => setExt(i, { serialNumber: e.target.value })} />
                        </div>
                        <div>
                          <label className="label text-xs">Type</label>
                          <select className="input" value={x.type} onChange={(e) => setExt(i, { type: e.target.value })}>
                            {EXT_TYPES.map((t) => <option key={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="label text-xs">Capacity</label>
                          <input className="input" placeholder="6kg" value={x.capacity} onChange={(e) => setExt(i, { capacity: e.target.value })} />
                        </div>
                        <div className="hidden sm:block" />
                        <div>
                          <label className="label text-xs">Purchase date</label>
                          <input type="date" className="input" value={x.purchaseDate} onChange={(e) => setExt(i, { purchaseDate: e.target.value })} />
                        </div>
                        <div>
                          <label className="label text-xs">Expiry date</label>
                          <input type="date" className="input" value={x.expiryDate} onChange={(e) => setExt(i, { expiryDate: e.target.value })} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>
      </Modal>

      {/* History modal */}
      <Modal open={!!historyFor} onClose={() => setHistoryFor(null)} title={`History — ${historyFor?.fullName || ''}`}>
        {history.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No activity recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {history.map((h) => (
              <li key={h.id} className="flex items-start gap-3 border-b border-slate-50 pb-3 dark:border-slate-800">
                <span className="mt-1 h-2 w-2 rounded-full bg-brand-500" />
                <div>
                  <p className="text-sm font-medium">{h.action}</p>
                  {h.note && <p className="text-xs text-slate-500">{h.note}</p>}
                  <p className="text-[10px] text-slate-400">{formatDateTime(h.createdAt)} · {h.actorEmail || 'system'}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      {/* Customer's purchased extinguishers */}
      <Modal open={!!extFor} onClose={() => setExtFor(null)} title={`Extinguishers — ${extFor?.fullName || ''}`} size="lg">
        {exts.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">No extinguishers registered to this customer yet.</p>
        ) : (
          <div className="space-y-2">
            {exts.map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                <div>
                  <p className="font-mono text-sm font-semibold">{e.serialNumber}</p>
                  <p className="text-xs text-slate-400">{e.type} · {e.capacity} · expires {formatDate(e.expiryDate)}</p>
                </div>
                <StatusBadge status={e.status} />
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete customer?"
        message={`"${deleteTarget?.fullName}" will be soft-deleted and can be restored later.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
