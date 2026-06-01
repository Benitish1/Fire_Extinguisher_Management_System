import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from './AuthLayout';
import { authApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME } from '../../utils/constants';
import { errorMessage } from '../../utils/format';
import { Spinner } from '../../components/ui/Primitives';

const LENGTH = 6;

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const { applySession } = useAuth();
  const email = location.state?.email || '';

  const [digits, setDigits] = useState(Array(LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const inputs = useRef([]);

  useEffect(() => {
    if (!email) navigate('/register', { replace: true });
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const setDigit = (i, val) => {
    const v = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    if (v && i < LENGTH - 1) inputs.current[i + 1]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const onPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!pasted) return;
    const next = Array(LENGTH).fill('');
    pasted.split('').forEach((d, idx) => (next[idx] = d));
    setDigits(next);
    inputs.current[Math.min(pasted.length, LENGTH - 1)]?.focus();
  };

  const submit = async (e) => {
    e?.preventDefault();
    const code = digits.join('');
    if (code.length !== LENGTH) return toast.error('Enter the 6-digit code');
    setLoading(true);
    try {
      const session = await authApi.verifyOtp({ email, code });
      const user = applySession(session);
      toast.success('Account verified!');
      navigate(ROLE_HOME[user.role] || '/', { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, 'Invalid code'));
      setDigits(Array(LENGTH).fill(''));
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    try {
      await authApi.resendOtp({ email, purpose: 'VERIFY_EMAIL' });
      toast.success('A new code has been sent.');
      setCooldown(30);
    } catch (err) {
      toast.error(errorMessage(err, 'Could not resend code'));
    }
  };

  return (
    <AuthLayout title="Verify your email" subtitle={`Enter the 6-digit code sent to ${email}`}>
      <form onSubmit={submit} className="space-y-6">
        <div className="flex justify-between gap-2" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (inputs.current[i] = el)}
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              className="input h-14 w-12 text-center text-xl font-bold"
            />
          ))}
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Spinner /> : 'Verify & continue'}
        </button>
      </form>
      <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Didn't get the code?{' '}
        <button onClick={resend} disabled={cooldown > 0} className="font-semibold text-brand-600 hover:underline disabled:opacity-50">
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
        </button>
      </div>
      <p className="mt-2 text-center text-sm">
        <Link to="/login" className="text-slate-500 hover:underline dark:text-slate-400">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
