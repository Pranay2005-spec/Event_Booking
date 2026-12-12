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
import { CategoryArtwork } from '../components/CategoryArtwork';
import { Modal } from '../components/Modal';
import { PageLoader, Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Booking } from '../types';
import {
  formatDateTime,
  formatPrice,
  isPast,
  seatsLabel,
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

              return (
                <article
                  key={booking.id}
                  className={`grid overflow-hidden rounded-[1.75rem] border-2 bg-white transition md:grid-cols-[220px_1fr] ${
                    confirmed
                      ? 'border-ink shadow-[4px_5px_0_#1a1712]'
                      : 'border-ink/15 opacity-80'
                  }`}
                >
                  <CategoryArtwork
                    category={booking.event.category}
                    code={booking.event.code}
                    className="min-h-[150px] w-full border-b-2 border-dashed border-ink/20 md:min-h-full md:border-b-0 md:border-r-2"
                    compact
                  />

                  <div className="flex flex-col gap-4 p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border-2 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] ${statusStyles[booking.status]}`}
                          >
                            {booking.status}
                          </span>
                          <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink/40">
                            Booking #{booking.id.slice(0, 8).toUpperCase()}
                          </span>
                        </div>
                        <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink">
                          {booking.event.name}
                        </h2>
                      </div>

                      <div className="text-right">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/45">
                          Paid
                        </p>
                        <p className="text-xl font-extrabold text-ink">
                          {formatPrice(booking.totalPrice)}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-2 text-sm font-semibold text-ink/60 sm:grid-cols-2 lg:grid-cols-3">
                      <p className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-brand" />
                        {formatDateTime(booking.event.dateTime)}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-brand" />
                        <span className="truncate">{booking.event.venue}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-brand" />
                        {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                      </p>
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t-2 border-dashed border-ink/10 pt-4">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-ink/50">
                        <span className="flex items-center gap-1.5">
                          <Clock3 className="h-3.5 w-3.5" />
                          Booked {formatDateTime(booking.bookedAt)}
                        </span>
                        {confirmed && (
                          <span className="flex items-center gap-1.5 text-sage">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {seatsLabel(booking.event.seatsAvailable)}
                          </span>
                        )}
                        {!confirmed && booking.cancelledAt && (
                          <span className="flex items-center gap-1.5">
                            <XCircle className="h-3.5 w-3.5" />
                            Cancelled {formatDateTime(booking.cancelledAt)}
                          </span>
                        )}
                      </div>

                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          className="rounded-full border-2 border-brand/40 bg-brand-soft px-4 py-2 text-xs font-extrabold text-brand-dark transition hover:border-brand hover:bg-brand hover:text-white"
                        >
                          Cancel booking
                        </button>
                      ) : (
                        <span className="rounded-full border border-ink/10 bg-cream px-4 py-2 text-xs font-bold text-ink/50">
                          {confirmed ? 'Event started' : 'Cancelled'}
                        </span>
                      )}
                    </div>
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
