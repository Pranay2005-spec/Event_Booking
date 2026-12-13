import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CaseSensitive,
  Check,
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
import type { LoginInput } from '../types';

interface LocationState {
  from?: string;
}

type Step = 'email' | 'password';
type DemoKind = 'user' | 'admin';

const LAST_EMAIL_KEY = 'eventhub:last-email';

const demoAccounts: Record<
  DemoKind,
  { email: string; password: string; name: string; blurb: string }
> = {
  user: {
    email: 'user@eventhub.dev',
    password: 'User@123',
    name: 'Booker demo',
    blurb: 'Browse, book and cancel',
  },
  admin: {
    email: 'admin@eventhub.dev',
    password: 'Admin@123',
    name: 'Admin demo',
    blurb: 'Manage events + book too',
  },
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const readRememberedEmail = () => {
  try {
    return window.localStorage.getItem(LAST_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
};

export const LoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from;

  const [step, setStep] = useState<Step>(() =>
    readRememberedEmail() ? 'password' : 'email',
  );
  const [email, setEmail] = useState(() => readRememberedEmail());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [capsLock, setCapsLock] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState<DemoKind | null>(null);
  const [error, setError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from || '/'} replace />;
  }

  const emailValid = emailPattern.test(email.trim());
  const busy = submitting || demoLoading !== null;

  const goToPassword = () => {
    setEmailTouched(true);
    if (!emailValid) {
      setError('Enter a valid email address to continue.');
      return;
    }
    setError('');
    setStep('password');
  };

  const finishSignIn = async (credentials: LoginInput, rememberEmail: boolean) => {
    const loggedIn = await login(credentials);

    try {
      if (rememberEmail) {
        window.localStorage.setItem(LAST_EMAIL_KEY, credentials.email.trim());
      } else {
        window.localStorage.removeItem(LAST_EMAIL_KEY);
      }
    } catch {
      /* storage is optional */
    }

    toast(`Welcome back, ${loggedIn.name.split(' ')[0]}!`, 'success');
    navigate(from || '/', { replace: true });
  };

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await finishSignIn({ email: email.trim(), password }, remember);
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not sign you in.');
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (kind: DemoKind) => {
    const account = demoAccounts[kind];
    setError('');
    setDemoLoading(kind);
    setEmail(account.email);
    setPassword(account.password);

    try {
      await finishSignIn(
        { email: account.email, password: account.password },
        true,
      );
    } catch (requestError) {
      const message = getApiErrorMessage(
        requestError,
        'That demo account could not sign in. Is the backend seeded?',
      );
      setError(message);
      toast(message, 'error');
    } finally {
      setDemoLoading(null);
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
      subtitle="Two quick steps and you are back in — book faster, keep every ticket in one place."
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
      {/* Step indicator */}
      <div className="mb-6 grid grid-cols-2 gap-2">
        {(
          [
            { key: 'email', label: 'Your email', icon: Mail },
            { key: 'password', label: 'Password', icon: LockKeyhole },
          ] as const
        ).map((item, index) => {
          const active = step === item.key;
          const done = step === 'password' && item.key === 'email';
          return (
            <div
              key={item.key}
              className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 transition ${
                active
                  ? 'border-ink bg-ink text-white shadow-[3px_4px_0_rgba(26,23,18,0.2)]'
                  : done
                    ? 'border-sage/30 bg-sage-soft text-sage'
                    : 'border-ink/10 bg-white text-ink/45'
              }`}
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-[10px] font-extrabold ${
                  active
                    ? 'border-white/30 bg-white/10 text-white'
                    : done
                      ? 'border-sage/30 bg-white text-sage'
                      : 'border-ink/15 bg-white text-ink/40'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em]">
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {step === 'email' ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            goToPassword();
          }}
          className="animate-rise space-y-4"
        >
          <label className="block">
            <span className="field-label">Email address</span>
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
              <input
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError('');
                }}
                onBlur={() => setEmailTouched(true)}
                className={`field-input pl-11 pr-11 ${
                  emailTouched && !emailValid && email ? 'border-brand/40' : ''
                }`}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
                required
              />
              {emailValid && email && (
                <span className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-sage-soft text-sage">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </span>
            <span className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-ink/45">
              <ShieldCheck className="h-3.5 w-3.5 text-sage" />
              Use the email you booked with. We never share it.
            </span>
          </label>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border-2 border-brand/25 bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            Continue with email <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-[11px] font-semibold leading-5 text-ink/45">
            We will ask for your password on the next step — no reloads, no
            surprises.
          </p>
        </form>
      ) : (
        <form onSubmit={handlePasswordSubmit} className="animate-rise space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-sm font-extrabold uppercase text-ink">
                {email.trim().charAt(0) || '?'}
              </span>
              <div className="min-w-0">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-ink/40">
                  Signing in as
                </p>
                <p className="truncate text-sm font-extrabold text-ink">{email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setPassword('');
                setError('');
                setCapsLock(false);
              }}
              className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold text-brand transition hover:bg-brand-soft"
            >
              Change
            </button>
          </div>

          <label className="block">
            <span className="field-label">Password</span>
            <span className="relative block">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError('');
                }}
                onKeyUp={(event) => setCapsLock(event.getModifierState('CapsLock'))}
                onKeyDown={(event) => setCapsLock(event.getModifierState('CapsLock'))}
                className="field-input px-11"
                placeholder="Your password"
                autoComplete="current-password"
                autoFocus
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

          {capsLock && (
            <p className="flex items-center gap-1.5 rounded-lg bg-sun-soft px-3 py-2 text-[11px] font-bold text-ink/70">
              <CaseSensitive className="h-3.5 w-3.5" />
              Caps Lock is on.
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-[11px] font-bold text-ink/60">
              <span
                className={`grid h-4 w-4 place-items-center rounded-[5px] border-2 transition ${
                  remember ? 'border-ink bg-ink text-white' : 'border-ink/25 bg-white'
                }`}
              >
                {remember && <Check className="h-3 w-3" />}
              </span>
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="sr-only"
              />
              Remember my email
            </label>

            <span
              className="text-[11px] font-bold text-ink/40"
              title="This demo does not send reset emails — use a demo account below."
            >
              Forgot password?
            </span>
          </div>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border-2 border-brand/25 bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={busy}>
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

          <button
            type="button"
            onClick={() => {
              setStep('email');
              setPassword('');
              setError('');
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-[11px] font-extrabold text-ink/50 transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Use a different email
          </button>
        </form>
      )}

      {/* Demo sign-in */}
      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
          Or one-click a demo
        </span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {(Object.keys(demoAccounts) as DemoKind[]).map((kind) => {
          const account = demoAccounts[kind];
          const loading = demoLoading === kind;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => void handleDemo(kind)}
              disabled={busy}
              className="group flex items-center gap-2.5 rounded-xl border-2 border-ink/10 bg-white px-3 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-ink hover:shadow-[2px_3px_0_#1a1712] disabled:pointer-events-none disabled:opacity-60"
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink ${
                  kind === 'admin' ? 'bg-mint' : 'bg-sun'
                }`}
              >
                {loading ? (
                  <Spinner className="h-4 w-4" />
                ) : kind === 'admin' ? (
                  <ShieldCheck className="h-4 w-4 text-ink" />
                ) : (
                  <User className="h-4 w-4 text-ink" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-extrabold text-ink">
                  {account.name}
                </span>
                <span className="block truncate text-[10px] font-semibold text-ink/50">
                  {account.blurb}
                </span>
              </span>
              {loading ? (
                <span className="ml-auto text-[9px] font-extrabold uppercase tracking-[0.1em] text-ink/40">
                  In…
                </span>
              ) : (
                <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-ink/30 transition group-hover:text-ink" />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] font-bold text-ink/40">
        <Sparkles className="h-3 w-3 text-brand" />
        Admins can book tickets too — the demo admin lands straight on the home
        page.
      </p>
    </AuthShell>
  );
};
