import { ArrowUpRight, Camera, Code2, Send, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CrowdSilhouette } from './Doodles';

export const Footer = () => {
  const { user } = useAuth();

  return (
    <footer className="relative mt-24 overflow-hidden border-t-2 border-ink/10 bg-paper">
      <div className="container-page relative z-10 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.6fr_0.6fr_0.8fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-ink text-sun">
                <Ticket className="h-4 w-4 -rotate-12" />
              </span>
              <span className="text-xl font-extrabold tracking-[-0.04em]">
                Event<span className="font-hand text-2xl font-bold text-ink/80">Hub</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm font-medium leading-6 text-ink/60">
              Bright nights, big ideas and good seats. Find something worth
              showing up for and book it in seconds.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { icon: Camera, label: 'Instagram' },
                { icon: Send, label: 'X' },
                { icon: Code2, label: 'GitHub' },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-white text-ink transition hover:bg-sun"
                  title={label}
                >
                  <Icon className="h-4 w-4" />
                  <span className="sr-only">{label}</span>
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink">Discover</p>
            <div className="mt-4 flex flex-col gap-3 text-sm font-bold text-ink/55">
              <Link to="/events" className="transition hover:text-brand">
                Upcoming events
              </Link>
              <Link to="/my-bookings" className="transition hover:text-brand">
                My bookings
              </Link>
              <Link to="/register" className="transition hover:text-brand">
                Create account
              </Link>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink">Company</p>
            <div className="mt-4 flex flex-col gap-3 text-sm font-bold text-ink/55">
              <span>About us</span>
              <span>Careers</span>
              <span>Partners</span>
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="transition hover:text-brand">
                  Admin studio
                </Link>
              )}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink">
              Ticket desk
            </p>
            <p className="mt-4 text-sm font-medium leading-6 text-ink/60">
              Questions about a booking?
              <br />
              <span className="font-extrabold text-ink">help@eventhub.dev</span>
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-sun px-3 py-1.5 text-[11px] font-extrabold text-ink">
              Secure checkout <ArrowUpRight className="h-3.5 w-3.5" />
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-ink/10 pt-6 text-xs font-semibold text-ink/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EventHub. Built for the love of live experiences.</p>
          <p>Made with React, Express &amp; Prisma.</p>
        </div>
      </div>

      <CrowdSilhouette className="pointer-events-none absolute -bottom-2 left-0 h-24 w-full text-cream" />
    </footer>
  );
};
