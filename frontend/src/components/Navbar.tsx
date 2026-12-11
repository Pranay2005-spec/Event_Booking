import { useEffect, useState } from 'react';
import {
  CalendarDays,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../utils/format';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-extrabold transition ${
    isActive ? 'bg-ink text-white' : 'text-ink/75 hover:bg-ink/5 hover:text-ink'
  }`;

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink/10 bg-sun">
      <div className="container-page flex h-[76px] items-center justify-between gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="EventHub home">
          <span className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-ink text-sun">
            <Ticket className="h-5 w-5 -rotate-12" strokeWidth={2.4} />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-ink bg-brand" />
          </span>
          <span className="text-[1.35rem] font-extrabold tracking-[-0.045em] text-ink">
            Event<span className="font-hand text-[1.7rem] font-bold text-ink/80">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Explore
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass}>
              My bookings
            </NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin studio
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-full border-2 border-ink/15 bg-white/70 py-1 pl-1 pr-3.5">
                <span className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 bg-mint text-xs font-extrabold text-ink">
                  {initials(user.name)}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[9rem] truncate text-xs font-extrabold text-ink">
                    {user.name}
                  </p>
                  <p className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/55">
                    {user.role === 'ADMIN' && <ShieldCheck className="h-3 w-3" />}
                    {user.role === 'ADMIN' ? 'Admin' : 'Member'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/15 bg-white/70 text-ink/60 transition hover:border-ink hover:text-ink"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="rounded-full px-4 py-2 text-sm font-extrabold text-ink/75 transition hover:bg-ink/5 hover:text-ink"
              >
                Sign up
              </Link>
              <Link
                to="/login"
                className="rounded-full border-2 border-ink/15 bg-white px-6 py-2.5 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:border-ink"
              >
                <LogIn className="mr-1.5 inline h-4 w-4" />
                Login
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/15 bg-white/70 text-ink md:hidden"
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t-2 border-ink/10 bg-sun px-5 pb-6 pt-2 md:hidden">
          {isAuthenticated && user && (
            <div className="mb-4 mt-3 flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-white p-3">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-mint text-sm font-extrabold text-ink">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
                <p className="truncate text-xs font-semibold text-ink/60">{user.email}</p>
              </div>
            </div>
          )}

          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-extrabold text-ink hover:bg-white/50"
            >
              <CalendarDays className="h-4 w-4" />
              Explore events
            </Link>
            {isAuthenticated && (
              <Link
                to="/my-bookings"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-extrabold text-ink hover:bg-white/50"
              >
                <Ticket className="h-4 w-4" />
                My bookings
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-extrabold text-ink hover:bg-white/50"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin studio
              </Link>
            )}
          </nav>

          <div className="mt-4 border-t-2 border-ink/10 pt-4">
            {isAuthenticated ? (
              <button type="button" onClick={handleLogout} className="btn-secondary w-full">
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
