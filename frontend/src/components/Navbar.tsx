import { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { initials } from '../utils/format';
import { Modal } from './Modal';

interface RailItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const useRailItems = (): RailItem[] => {
  const { user } = useAuth();
  const items: RailItem[] = [
    { to: '/', label: 'Home', icon: Compass, end: true },
    { to: '/events', label: 'All events', icon: LayoutGrid },
    { to: '/my-bookings', label: 'My bookings', icon: Ticket },
  ];

  if (user?.role === 'ADMIN') {
    items.push({ to: '/admin', label: 'Admin studio', icon: LayoutDashboard });
  }

  return items;
};

const railClass = (active: boolean, compact: boolean) =>
  `group relative grid ${
    compact ? 'h-10 w-10' : 'h-12 w-12'
  } place-items-center rounded-full border-2 transition duration-200 ${
    active
      ? 'border-ink bg-ink text-sun shadow-[3px_4px_0_rgba(26,23,18,0.25)]'
      : 'border-ink/12 bg-white/70 text-ink/60 hover:-translate-y-0.5 hover:border-ink hover:bg-white hover:text-ink'
  }`;

const RailTooltip = ({ label }: { label: string }) => (
  <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-full border-2 border-ink bg-ink px-3 py-1 text-[11px] font-extrabold text-white opacity-0 shadow-[3px_4px_0_rgba(26,23,18,0.2)] transition group-hover:opacity-100 lg:block">
    {label}
  </span>
);

const RailLink = ({ item, compact = false }: { item: RailItem; compact?: boolean }) => (
  <NavLink
    to={item.to}
    end={item.end}
    aria-label={item.label}
    className={({ isActive }) => railClass(isActive, compact)}
  >
    <item.icon className={compact ? 'h-4 w-4' : 'h-[18px] w-[18px]'} strokeWidth={2.2} />
    <RailTooltip label={item.label} />
  </NavLink>
);

/** Blended top bar: brand on the left, session actions on the right. */
export const TopBar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [signOutOpen, setSignOutOpen] = useState(false);

  const confirmSignOut = () => {
    setSignOutOpen(false);
    logout();
    navigate('/');
    toast('Signed out — see you at the next show!', 'info');
  };

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-40">
        <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8 lg:pl-[104px]">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="EventHub home">
            <span className="relative grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-ink text-sun">
              <Ticket className="h-[18px] w-[18px] -rotate-12" strokeWidth={2.4} />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-ink bg-brand" />
            </span>
            <span className="text-xl font-extrabold tracking-[-0.045em] text-ink">
              Event<span className="font-hand text-2xl font-bold text-ink/75">Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-2.5 rounded-full bg-white/60 py-1 pl-1 pr-3.5 backdrop-blur-sm">
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-mint text-[11px] font-extrabold text-ink">
                    {initials(user.name)}
                  </span>
                  <span className="hidden leading-tight sm:block">
                    <span className="block max-w-[9rem] truncate text-xs font-extrabold text-ink">
                      {user.name}
                    </span>
                    <span className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/50">
                      {user.role === 'ADMIN' && <ShieldCheck className="h-3 w-3" />}
                      {user.role === 'ADMIN' ? 'Admin' : 'Member'}
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSignOutOpen(true)}
                  className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/10 bg-white/60 text-ink/55 backdrop-blur-sm transition hover:border-ink hover:text-ink"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                {pathname !== '/register' && (
                  <Link
                    to="/register"
                    className="rounded-full px-3 py-2 text-sm font-extrabold text-ink/70 transition hover:text-ink"
                  >
                    Sign up
                  </Link>
                )}
                {pathname !== '/login' && (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white/80 px-5 py-2.5 text-sm font-extrabold text-ink backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white"
                  >
                    <LogIn className="h-4 w-4" />
                    Login
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      <Modal
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        title="Sign out of EventHub?"
        description="You can sign back in any time — your bookings will be waiting."
        maxWidth="max-w-md"
      >
        {user && (
          <div className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 bg-cream p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-mint text-xs font-extrabold text-ink">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-ink">{user.name}</p>
              <p className="truncate text-xs font-semibold text-ink/55">{user.email}</p>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => setSignOutOpen(false)}
            className="btn-secondary flex-1 justify-center"
          >
            Stay signed in
          </button>
          <button
            type="button"
            onClick={confirmSignOut}
            className="btn-primary flex-1 justify-center"
          >
            <LogOut className="h-4 w-4" />
            Yes, sign out
          </button>
        </div>
      </Modal>
    </>
  );
};

/** Round floating rail — primary navigation. */
export const SideRail = () => {
  const items = useRailItems();

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed left-0 top-0 z-50 hidden h-screen w-[72px] flex-col items-center justify-center gap-4 overflow-y-auto border-r-2 border-ink/10 bg-paper/85 py-6 backdrop-blur-sm lg:flex"
      >
        {items.map((item) => (
          <RailLink key={item.to} item={item} />
        ))}

        <span className="mt-1 h-8 w-px bg-ink/10" aria-hidden="true" />
        <span className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-ink/35 [writing-mode:vertical-rl]">
          EventHub
        </span>
      </nav>

      <nav
        aria-label="Primary"
        className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-full border-2 border-ink bg-white/95 p-1.5 shadow-[4px_5px_0_#1a1712] backdrop-blur lg:hidden"
      >
        {items.map((item) => (
          <RailLink key={item.to} item={item} compact />
        ))}
      </nav>
    </>
  );
};

export const Navbar = () => (
  <>
    <TopBar />
    <SideRail />
  </>
);
