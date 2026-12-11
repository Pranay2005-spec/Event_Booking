import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { AuthShell } from '../components/AuthShell';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface LocationState {
  from?: string;
}

export const LoginPage = () => {
  const { login, isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={from || (user?.role === 'ADMIN' ? '/admin' : '/')} replace />;
  }

  const fillDemo = (kind: 'user' | 'admin') => {
    setEmail(kind === 'admin' ? 'admin@eventhub.dev' : 'user@eventhub.dev');
    setPassword(kind === 'admin' ? 'Admin@123' : 'User@123');
    setError('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const loggedIn = await login({ email, password });
      toast(`Welcome back, ${loggedIn.name.split(' ')[0]}!`, 'success');
      navigate(from || (loggedIn.role === 'ADMIN' ? '/admin' : '/'), {
        replace: true,
      });
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not sign you in.');
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Your seats are
          <br />
          <span className="text-brand">waiting.</span>
        </>
      }
      subtitle="Sign in to book tickets, manage your plans, and keep every event in one place."
      footer={
        <>
          New to EventHub?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-extrabold text-brand underline decoration-brand/30 underline-offset-4 hover:text-brand-dark"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="field-label">Email address</span>
          <span className="relative block">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field-input pl-11"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </span>
        </label>

        <label className="block">
          <span className="field-label">Password</span>
          <span className="relative block">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field-input px-11"
              placeholder="Your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
        </label>

        {error && (
          <p className="rounded-xl border-2 border-brand/25 bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner className="h-4 w-4" /> Signing you in…
            </>
          ) : (
            <>
              Sign in <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-7 rounded-2xl border-2 border-ink/10 bg-cream p-4">
        <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/60">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          Try a demo account
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => fillDemo('user')}
            className="flex items-center gap-2 rounded-xl border-2 border-ink/10 bg-white px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-ink"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-sun text-ink">
              <User className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-xs font-extrabold text-ink">Booker demo</span>
              <span className="block text-[10px] font-semibold text-ink-muted">user@eventhub.dev</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => fillDemo('admin')}
            className="flex items-center gap-2 rounded-xl border-2 border-ink/10 bg-white px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-ink"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-mint text-ink">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-xs font-extrabold text-ink">Admin demo</span>
              <span className="block text-[10px] font-semibold text-ink-muted">admin@eventhub.dev</span>
            </span>
          </button>
        </div>
      </div>
    </AuthShell>
  );
};
