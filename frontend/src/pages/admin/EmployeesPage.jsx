import { useState } from 'react';
import toast from 'react-hot-toast';
import { UserPlus, UserCog, Power } from 'lucide-react';
import { usersApi } from '../../api/endpoints';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { ROLES } from '../../utils/constants';
import { errorMessage, initials } from '../../utils/format';
import { PageHeader, Card, TableSkeleton, EmptyState, Pagination, Badge, Spinner } from '../../components/ui/Primitives';
import SearchBar from '../../components/ui/SearchBar';
import Modal from '../../components/ui/Modal';

const empty = { fullName: '', email: '', password: '', phone: '', role: ROLES.EMPLOYEE };

export default function EmployeesPage() {
  const { items, meta, loading, setPage, setSearch, setFilter, reload, params } = usePaginatedList(usersApi.list);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await usersApi.createStaff(form);
      toast.success('Staff account created');
      setOpen(false);
      setForm(empty);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    try {
      await usersApi.setActive(u.id, !u.isActive);
      toast.success(u.isActive ? 'Account deactivated' : 'Account activated');
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const changeRole = async (u, role) => {
    try {
      await usersApi.changeRole(u.id, role);
      toast.success('Role updated');
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Manage all system users — admins, safety officers and customers"
        actions={
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <UserPlus className="h-4 w-4" /> Add staff
          </button>
        }
      />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar onSearch={setSearch} placeholder="Search name or email…" />
          <select className="input sm:w-44" value={params.role || ''} onChange={(e) => setFilter({ role: e.target.value || undefined })}>
            <option value="">All roles</option>
            {Object.values(ROLES).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {loading ? (
          <TableSkeleton cols={4} />
        ) : items.length === 0 ? (
          <EmptyState title="No users found" icon={UserCog} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500 dark:border-slate-800">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                          {initials(u.fullName)}
                        </div>
                        <div>
                          <p className="font-semibold">{u.fullName}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <select
                        className="rounded-lg border border-slate-200 bg-transparent px-2 py-1 text-xs dark:border-slate-700"
                        value={u.role}
                        onChange={(e) => changeRole(u, e.target.value)}
                      >
                        {Object.values(ROLES).map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="py-3">
                      {u.isActive ? (
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Active</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">Inactive</Badge>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button onClick={() => toggleActive(u)} className="btn-ghost text-xs">
                        <Power className="h-3.5 w-3.5" /> {u.isActive ? 'Deactivate' : 'Activate'}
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
        title="Create staff account"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" onClick={create} disabled={saving}>{saving ? <Spinner /> : 'Create'}</button>
          </>
        }
      >
        <form onSubmit={create} className="space-y-3">
          <div>
            <label className="label">Full name</label>
            <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Temporary password</label>
            <input className="input" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value={ROLES.EMPLOYEE}>Employee / Safety Officer</option>
              <option value={ROLES.ADMIN}>Administrator</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
