import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  IndianRupee,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { bookingsApi } from '../api/services';
import { EventPoster } from '../components/EventPoster';
import { Modal } from '../components/Modal';
import { PageLoader, Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Booking } from '../types';
import {
  formatDateTime,
  formatPrice,
  isPast,
} from '../utils/format';

const statusStyles = {
  CONFIRMED: 'border-ink bg-mint text-ink',
  CANCELLED: 'border-ink/15 bg-cream text-ink/55',
};

export const MyBookingsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await bookingsApi.mine());
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load your bookings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const stats = useMemo(() => {
    const confirmed = bookings.filter((booking) => booking.status === 'CONFIRMED');
    const upcoming = confirmed.filter((booking) => !isPast(booking.event.dateTime));
    return {
      upcoming: upcoming.reduce((sum, booking) => sum + booking.tickets, 0),
      confirmed: confirmed.length,
      spent: confirmed.reduce((sum, booking) => sum + booking.totalPrice, 0),
    };
  }, [bookings]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);

    try {
      const updated = await bookingsApi.cancel(cancelTarget.id);
      setBookings((current) =>
        current.map((booking) => (booking.id === updated.id ? updated : booking)),
      );
      toast('Booking cancelled and your seats were released.', 'success');
      setCancelTarget(null);
    } catch (requestError) {
      toast(
        getApiErrorMessage(requestError, 'Could not cancel this booking.'),
        'error',
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="container-page pb-10 pt-28 sm:pb-14 sm:pt-32">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Your ticket wallet
          </p>
          <h1 className="heading-lg mt-3">Plans in motion.</h1>
          <p className="mt-3 max-w-xl text-sm font-semibold leading-6 text-ink/55">
            {user?.name.split(' ')[0]}, here is everything you have booked. Keep
            the plans you love or release seats you no longer need.
          </p>
        </div>
        <Link to="/" className="btn-sun shrink-0">
          <Ticket className="h-4 w-4" />
          Browse events
        </Link>
      </div>

      {!loading && !error && (
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: 'Tickets booked',
              value: stats.upcoming,
              caption: 'for upcoming events',
              icon: Ticket,
              tone: 'bg-sun',
            },
            {
              label: 'Confirmed bookings',
              value: stats.confirmed,
              caption: 'in your wallet',
              icon: CheckCircle2,
              tone: 'bg-mint',
            },
            {
              label: 'Total ticket value',
              value: formatPrice(stats.spent),
              caption: 'across active bookings',
              icon: IndianRupee,
              tone: 'bg-lime',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`flex items-center gap-4 rounded-2xl border-2 border-ink p-4 shadow-[3px_4px_0_#1a1712] ${stat.tone}`}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-white/80">
                <stat.icon className="h-5 w-5 text-ink" />
              </span>
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/55">
                  {stat.label}
                </p>
                <p className="text-xl font-extrabold tracking-[-0.02em] text-ink">
                  {stat.value}
                </p>
                <p className="text-[10px] font-bold text-ink/50">{stat.caption}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <div className="rounded-[1.75rem] border-2 border-brand/30 bg-brand-soft p-8 text-center">
            <p className="heading-md text-brand-dark">Wallet temporarily out of reach.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadBookings()} className="btn-secondary mt-5">
              <Spinner className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-sun">
              <Ticket className="h-7 w-7" />
            </div>
            <h2 className="heading-md mt-5">No tickets yet. Let&apos;s fix that.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
              Find a concert, conference, or matchday that sounds like you. Your
              booked seats will appear here instantly.
            </p>
            <Link to="/" className="btn-primary mt-6">
              Explore events <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const confirmed = booking.status === 'CONFIRMED';
              const canCancel = confirmed && !isPast(booking.event.dateTime);
              const action = canCancel ? (
                <button
                  type="button"
                  onClick={() => setCancelTarget(booking)}
                  className="shrink-0 rounded-full border-2 border-brand/40 bg-white px-3 py-1.5 text-[11px] font-extrabold text-brand-dark transition hover:border-brand hover:bg-brand hover:text-white"
                >
                  Cancel booking
                </button>
              ) : (
                <span className="shrink-0 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[11px] font-bold text-ink/50">
                  {confirmed && !canCancel ? 'Event started' : 'Cancelled'}
                </span>
              );

              return (
                <article
                  key={booking.id}
                  className={`overflow-hidden rounded-[1.5rem] border-2 bg-white transition ${
                    confirmed
                      ? 'border-ink shadow-[3px_4px_0_#1a1712]'
                      : 'border-ink/15 bg-white/70'
                  }`}
                >
                  <div className="flex items-stretch gap-3 p-3 sm:gap-4 sm:p-4">
                    <EventPoster
                      event={booking.event}
                      className="h-[104px] w-[86px] shrink-0 rounded-xl border-2 border-ink/10 sm:h-[128px] sm:w-[108px] md:h-[136px] md:w-[136px]"
                      compact
                    />

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border-2 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em] ${statusStyles[booking.status]}`}
                        >
                          {booking.status}
                        </span>
                        <span className="truncate text-[9px] font-extrabold uppercase tracking-[0.08em] text-ink/40">
                          #{booking.id.slice(0, 8).toUpperCase()}
                        </span>

                        <span className="ml-auto shrink-0 text-right text-sm font-extrabold leading-tight text-ink md:hidden">
                          {formatPrice(booking.totalPrice)}
                        </span>
                      </div>

                      <h2 className="mt-1 line-clamp-2 text-[15px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-lg md:text-2xl">
                        {booking.event.name}
                      </h2>

                      <div className="mt-auto grid gap-x-6 gap-y-0.5 pt-2 text-[11px] font-semibold text-ink/55 sm:text-xs md:max-w-[560px] md:grid-cols-2">
                        <p className="flex min-w-0 items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-brand" />
                          <span className="truncate">{formatDateTime(booking.event.dateTime)}</span>
                        </p>
                        <p className="flex min-w-0 items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" />
                          <span className="truncate">
                            {booking.event.venue} · {booking.event.city}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Ticket className="h-3.5 w-3.5 shrink-0 text-brand" />
                          {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="hidden w-[158px] shrink-0 flex-col items-end justify-between border-l-2 border-dashed border-ink/10 pl-4 md:flex">
                      <div className="text-right">
                        <p className="text-[8px] font-extrabold uppercase tracking-[0.1em] text-ink/40">
                          Paid
                        </p>
                        <p className="text-xl font-extrabold leading-tight text-ink">
                          {formatPrice(booking.totalPrice)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        {action}
                        <span className="max-w-[140px] text-right text-[9px] font-bold leading-tight text-ink/40">
                          Booked {formatDateTime(booking.bookedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t-2 border-dashed border-ink/10 bg-cream/40 px-3 py-2 md:hidden">
                    <span className="flex min-w-0 items-center gap-1.5 text-[10px] font-bold text-ink/45">
                      <Clock3 className="h-3 w-3 shrink-0" />
                      <span className="truncate">
                        Booked {formatDateTime(booking.bookedAt)}
                      </span>
                    </span>

                    {action}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={cancelling ? () => undefined : () => setCancelTarget(null)}
        title="Release these seats?"
        description="Your booking will be cancelled and the seats will return to the event."
        maxWidth="max-w-md"
      >
        {cancelTarget && (
          <div>
            <div className="rounded-2xl border-2 border-ink bg-white p-4">
              <p className="text-xl font-extrabold leading-tight text-ink">
                {cancelTarget.event.name}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink/55">
                <CalendarDays className="h-4 w-4 text-brand" />
                {formatDateTime(cancelTarget.event.dateTime)}
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink/55">
                <Ticket className="h-4 w-4 text-brand" />
                {cancelTarget.tickets} ticket{cancelTarget.tickets > 1 ? 's' : ''} ·{' '}
                {formatPrice(cancelTarget.totalPrice)}
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
                className="btn-secondary flex-1"
              >
                Keep booking
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink bg-brand px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark disabled:opacity-60"
              >
                {cancelling ? <Spinner className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {cancelling ? 'Cancelling…' : 'Yes, cancel'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
