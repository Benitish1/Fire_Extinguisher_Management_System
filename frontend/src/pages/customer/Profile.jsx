import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { UserCircle } from 'lucide-react';
import { customersApi } from '../../api/endpoints';
import { errorMessage } from '../../utils/format';
import { PageHeader, Card, PageLoader, EmptyState, Spinner } from '../../components/ui/Primitives';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ phone: '', address: '', companyName: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    customersApi
      .mine()
      .then((p) => {
        setProfile(p);
        setForm({ phone: p.phone || '', address: p.address || '', companyName: p.companyName || '' });
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await customersApi.update(profile.id, form);
      setProfile(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your account details" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-2xl font-bold text-white">
              {user?.fullName?.[0]}
            </div>
            <p className="mt-3 text-lg font-bold">{user?.fullName}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="badge mt-2 bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">{user?.role}</span>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          {!profile ? (
            <EmptyState
              title="No customer profile linked"
              message="Your login isn't linked to a customer record yet. Contact your provider."
              icon={UserCircle}
            />
          ) : (
            <form onSubmit={save} className="space-y-4">
              <h3 className="font-semibold">Contact details</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Full name</label>
                  <input className="input" value={profile.fullName} disabled />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" value={profile.email} disabled />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div>
                  <label className="label">Company</label>
                  <input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Address</label>
                  <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
              </div>
              <button className="btn-primary" disabled={saving}>{saving ? <Spinner /> : 'Save changes'}</button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
