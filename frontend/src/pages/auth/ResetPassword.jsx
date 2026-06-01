import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import { authApi } from '../../api/endpoints';
import { errorMessage } from '../../utils/format';
import { Spinner } from '../../components/ui/Primitives';

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: location.state?.email || '',
    code: '',
    newPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Countdown for the "Resend code" button.
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const resendCode = async () => {
    if (cooldown > 0) return;
    if (!form.email) return toast.error('Enter your email first');
    try {
      await authApi.resendOtp({ email: form.email, purpose: 'RESET_PASSWORD' });
      toast.success('A new reset code has been sent.');
      setCooldown(30);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not resend code'));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.resetPassword(form);
      toast.success('Password reset! Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, 'Reset failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Enter the code from your email and a new password">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Email</label>
          <input
            type="email"
            required
            className="input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label">Reset code</label>
            <button
              type="button"
              onClick={resendCode}
              disabled={cooldown > 0}
              className="text-xs font-medium text-brand-600 hover:underline disabled:opacity-50"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
          </div>
          <input
            required
            inputMode="numeric"
            maxLength={6}
            className="input tracking-[0.5em]"
            placeholder="123456"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.replace(/\D/g, '') })}
          />
          <p className="mt-1 text-xs text-slate-400">The code expires 5 minutes after it's sent.</p>
        </div>
        <div>
          <label className="label">New password</label>
          <input
            type="password"
            required
            className="input"
            placeholder="Min 8 chars, with upper, lower & number"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner /> : 'Reset password'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
