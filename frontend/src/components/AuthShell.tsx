import { ReactNode } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CrowdSilhouette, SparkDoodle, Squiggle, TicketDoodle } from './Doodles';

interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export const AuthShell = ({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) => (
  <div className="container-page py-10 sm:py-14">
    <div className="grid overflow-hidden rounded-[2rem] border-2 border-ink bg-paper shadow-[7px_8px_0_#1a1712] lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="hero-sun relative hidden overflow-hidden border-r-2 border-ink p-10 lg:flex lg:flex-col">
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="relative flex h-full flex-col">
          <Link to="/" className="inline-flex w-fit items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-ink text-sun">
              <Ticket className="h-4 w-4 -rotate-12" />
            </span>
            <span className="text-xl font-extrabold tracking-[-0.04em] text-ink">
              Event<span className="font-hand text-2xl font-bold text-ink/80">Hub</span>
            </span>
          </Link>

          <div className="my-auto py-10">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white/60 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink">
              <Sparkles className="h-3.5 w-3.5" />
              Your next memory starts here
            </span>
            <h2 className="mt-6 text-[2.6rem] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink xl:text-5xl">
              Good seats.
              <br />
              Great stories.
              <br />
              <span className="relative inline-block">
                Zero fuss.
                <Squiggle className="absolute -bottom-2 left-0 h-3.5 w-full text-brand" />
              </span>
            </h2>
            <p className="mt-6 max-w-sm text-sm font-semibold leading-6 text-ink/65">
              Browse hand-picked events, reserve in a tap, and keep every ticket
              in one bright little place.
            </p>

            <div className="mt-7 space-y-2.5">
              {[
                'Instant seat reservation',
                'Free cancellation before the event',
                'One account for every experience',
              ].map((item) => (
                <p key={item} className="flex items-center gap-2.5 text-sm font-bold text-ink/75">
                  <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink bg-lime">
                    <CheckCircle2 className="h-3 w-3 text-ink" />
                  </span>
                  {item}
                </p>
              ))}
            </div>
          </div>

          <div className="relative z-10">
            <TicketDoodle className="w-52 rotate-[-8deg]" fill="#fdfbf5" accent="#ef5b45" />
            <SparkDoodle className="absolute -right-2 top-0 w-9" />
          </div>
        </div>

        <CrowdSilhouette className="pointer-events-none absolute -bottom-1 left-0 h-20 w-full text-[#dba716]" />
      </aside>

      <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
        <Link
          to="/"
          className="mb-8 inline-flex w-fit items-center gap-2 text-xs font-extrabold text-ink/55 transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to events
        </Link>

        <p className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
          {eyebrow}
        </p>
        <h1 className="heading-lg mt-3">{title}</h1>
        <p className="mt-3 max-w-md text-sm font-semibold leading-6 text-ink/55">{subtitle}</p>

        <div className="mt-8">{children}</div>

        <div className="mt-7 text-center text-sm font-semibold text-ink/55">{footer}</div>
      </section>
    </div>
  </div>
);
