import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Minus,
  Mic2,
  Plus,
  ShieldCheck,
  Smartphone,
  Ticket,
  UserRoundX,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { bookingsApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Booking, Event } from '../types';
import {
  formatDay,
  formatLongDate,
  formatMonth,
  formatPrice,
  formatTime,
  isPast,
  seatsLabel,
} from '../utils/format';
import { buildSeatMap, MAX_SEATS_PER_BOOKING, type Seat } from '../utils/seats';
import { EventPoster } from './EventPoster';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

type Step = 'details' | 'seats' | 'payment' | 'done';

type PaymentMethod = 'upi' | 'card';

interface BookingFlowProps {
  event: Event | null;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

const categoryBlurbs: Record<string, string> = {
  concert:
    'One night, a wall of sound and a room full of people who know every word. Doors open early so you can settle in before the first riff.',
  conference:
    'A day of sharp talks, live demos and hallway conversations with the people building what comes next.',
  sports:
    'Forty-eight minutes of end-to-end action with the loudest crowd in the country behind every possession.',
  theatre:
    'Live performance, sharp writing and a room that laughs, gasps and applauds together. Latecomers may have to wait for a pause.',
  food:
    'A wander-through feast of small plates, street classics and sweet finishes from kitchens worth queueing for.',
  workshop:
    'Hands-on, small-group and genuinely practical. Bring a laptop or a notebook — you will leave with something made.',
  business:
    'Short talks, honest panels and a room of people worth meeting. Bring plenty of business cards.',
};

const getBlurb = (category: string) =>
  Object.entries(categoryBlurbs).find(([key]) => category.toLowerCase().includes(key))?.[1] ??
  'A memorable evening out with the people you like best. Book early — the good seats always go first.';

const stepCopy: Record<Step, { title: string; description: string }> = {
  details: {
    title: 'Event details',
    description: 'Everything about the show before you pick your seats.',
  },
  seats: {
    title: 'Pick your seats',
    description: `Tap the seats you want on the map — up to ${MAX_SEATS_PER_BOOKING} tickets per booking.`,
  },
  payment: {
    title: 'Secure checkout',
    description: 'Demo checkout: no real payment is taken.',
  },
  done: {
    title: "You're going!",
    description: 'Your booking is confirmed and the seats are yours.',
  },
};

const InfoRow = ({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) => (
  <div className="flex items-start gap-3 rounded-xl border border-ink/10 bg-white px-3.5 py-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
    <div className="min-w-0">
      <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/40">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold leading-snug text-ink">{value}</p>
    </div>
  </div>
);

export const BookingFlow = ({ event, onClose, onBooked }: BookingFlowProps) => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState<Step>('details');
  const [selected, setSelected] = useState<string[]>([]);
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setStep('details');
    setSelected([]);
    setMethod('upi');
    setSubmitting(false);
    setError('');
    setBooking(null);
  }, [event?.id]);

  const seatMap = useMemo(
    () => (event ? buildSeatMap(event.id, event.seatsAvailable) : null),
    [event?.id, event?.seatsAvailable],
  );

  const allSeats = useMemo<Seat[]>(
    () => (seatMap ? seatMap.rows.flatMap((row) => row.seats) : []),
    [seatMap],
  );

  const maxSelectable = Math.min(
    MAX_SEATS_PER_BOOKING,
    Math.max(seatMap?.available ?? 0, 0),
  );

  if (!event) return null;

  const soldOut = event.seatsAvailable === 0;
  const past = isPast(event.dateTime);
  const total = event.ticketPrice * selected.length;
  const copy = stepCopy[step];
  const seatNumbers = [...selected].sort((first, second) => {
    const firstRow = first.charCodeAt(0);
    const secondRow = second.charCodeAt(0);
    if (firstRow !== secondRow) return firstRow - secondRow;
    return Number(first.slice(1)) - Number(second.slice(1));
  });

  const toggleSeat = (seat: Seat) => {
    if (seat.taken) return;
    setError('');

    setSelected((current) => {
      if (current.includes(seat.id)) {
        return current.filter((id) => id !== seat.id);
      }
      if (current.length >= maxSelectable) {
        toast(`You can book up to ${maxSelectable} seats at a time.`, 'info');
        return current;
      }
      return [...current, seat.id];
    });
  };

  const addSeat = () => {
    if (selected.length >= maxSelectable) {
      toast(`You can book up to ${maxSelectable} seats at a time.`, 'info');
      return;
    }
    const next = allSeats.find((seat) => !seat.taken && !selected.includes(seat.id));
    if (next) setSelected((current) => [...current, next.id]);
  };

  const removeSeat = () => {
    setSelected((current) => current.slice(0, -1));
  };

  const startSeatSelection = () => {
    if (!isAuthenticated) {
      toast('Sign in to choose seats and book tickets.', 'info');
      onClose();
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }

    setError('');
    setStep('seats');
  };

  const pay = async () => {
    if (selected.length === 0) return;

    setSubmitting(true);
    setError('');

    try {
      const created = await bookingsApi.create(event.id, selected.length);
      setBooking(created);
      onBooked(created);
      toast(
        `${selected.length} ticket${selected.length > 1 ? 's' : ''} booked for ${event.name}.`,
        'success',
      );
      setStep('done');
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not complete this booking.');
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const goToBookings = () => {
    onClose();
    navigate('/my-bookings');
  };

  return (
    <Modal
      open
      onClose={submitting ? () => undefined : onClose}
      title={copy.title}
      description={copy.description}
      maxWidth="max-w-5xl"
    >
      {step === 'details' && (
        <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
          <div className="relative mx-auto w-full max-w-[290px] overflow-hidden rounded-[1.4rem] border-2 border-ink bg-cream shadow-[4px_5px_0_#1a1712]">
            <EventPoster event={event} className="aspect-[2/3] w-full" />
            <div className="absolute left-3 top-3 grid place-items-center rounded-xl bg-white/95 px-3 py-1.5 shadow-[2px_3px_0_rgba(26,23,18,0.18)]">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.08em] text-ink/55">
                {formatMonth(event.dateTime)}
              </span>
              <span className="text-xl font-extrabold leading-none text-ink">
                {formatDay(event.dateTime)}
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              {event.category} · {event.city}
            </p>
            <h3 className="heading-md mt-2">{event.name}</h3>

            {event.artist && (
              <p className="mt-2 flex items-center gap-2 text-sm font-bold text-ink/60">
                <Mic2 className="h-4 w-4 text-brand" />
                {event.artist}
              </p>
            )}

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <InfoRow
                icon={CalendarDays}
                label="Date"
                value={formatLongDate(event.dateTime)}
              />
              <InfoRow
                icon={Clock3}
                label="Showtime"
                value={`${formatTime(event.dateTime)} · doors open 30 min before`}
              />
              <InfoRow
                icon={MapPin}
                label="Venue"
                value={`${event.venue}, ${event.city}`}
              />
              <InfoRow
                icon={Ticket}
                label="Tickets"
                value={`${formatPrice(event.ticketPrice)} each · ${seatsLabel(event.seatsAvailable)}`}
              />
            </div>

            <p className="mt-4 text-sm font-semibold leading-6 text-ink/55">
              {getBlurb(event.category)}
            </p>

            <div className="mt-5 flex flex-col gap-3 rounded-2xl border-2 border-ink bg-white p-4 shadow-[3px_4px_0_#1a1712] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/40">
                  From
                </p>
                <p className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
                  {formatPrice(event.ticketPrice)}
                </p>
              </div>

              <button
                type="button"
                onClick={startSeatSelection}
                disabled={soldOut || past}
                className="btn-primary justify-center disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
              >
                {soldOut ? (
                  <>Sold out</>
                ) : past ? (
                  <>This event has ended</>
                ) : (
                  <>
                    <Ticket className="h-4 w-4" /> Book tickets
                  </>
                )}
              </button>
            </div>

            {!isAuthenticated && !soldOut && !past && (
              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-ink/45">
                <UserRoundX className="h-3.5 w-3.5" />
                No account yet? You can browse freely — sign in when you are ready to pick seats.
              </p>
            )}
          </div>
        </div>
      )}

      {step === 'seats' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setStep('details')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-ink/50 transition hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to details
            </button>

            <div className="mt-4 rounded-[1.5rem] border-2 border-ink/10 bg-cream/60 p-3 sm:p-5">
              <div className="mx-auto mb-5 w-3/4 rounded-t-[100%] border-2 border-ink/20 bg-white px-4 py-2 text-center">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-ink/45">
                  Stage / screen this way
                </p>
              </div>

              <div className="overflow-x-auto pb-2">
                <div className="mx-auto w-max">
                  {seatMap?.rows.map((row) => (
                    <div
                      key={row.label}
                      className="mb-1.5 flex items-center justify-center gap-1"
                    >
                      <span className="w-4 text-[10px] font-extrabold text-ink/35">
                        {row.label}
                      </span>

                      {row.seats.map((seat, index) => {
                        const isSelected = selected.includes(seat.id);
                        return (
                          <span key={seat.id} className="flex items-center">
                            {index === Math.ceil(row.seats.length / 2) && (
                              <span className="w-2 sm:w-4" aria-hidden="true" />
                            )}
                            <button
                              type="button"
                              onClick={() => toggleSeat(seat)}
                              disabled={seat.taken}
                              aria-label={`Seat ${seat.id}${seat.taken ? ' (already booked)' : ''}`}
                              aria-pressed={isSelected}
                              title={
                                seat.taken
                                  ? `Seat ${seat.id} · already booked`
                                  : `Seat ${seat.id}`
                              }
                              className={`h-6 w-6 rounded-t-[5px] border-2 text-[8px] font-extrabold transition sm:h-7 sm:w-7 ${
                                seat.taken
                                  ? 'cursor-not-allowed border-ink/10 bg-ink/10 text-ink/25'
                                  : isSelected
                                    ? 'border-ink bg-mint text-ink shadow-[1px_2px_0_#1a1712]'
                                    : 'border-ink/25 bg-white text-ink/45 hover:-translate-y-0.5 hover:border-ink hover:bg-sun/60 hover:text-ink'
                              }`}
                            >
                              {seat.number}
                            </button>
                          </span>
                        );
                      })}

                      <span className="w-4 text-[10px] font-extrabold text-ink/35">
                        {row.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 border-t-2 border-dashed border-ink/15 pt-3 text-[10px] font-extrabold text-ink/50">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-t-[3px] border-2 border-ink/25 bg-white" />
                  Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-t-[3px] border-2 border-ink bg-mint" />
                  Selected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-t-[3px] border-2 border-ink/10 bg-ink/10" />
                  Booked
                </span>
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-0 lg:self-start">
            <div className="rounded-[1.5rem] border-2 border-ink bg-white p-4 shadow-[4px_5px_0_#1a1712]">
              <div className="flex items-center gap-3">
                <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg border-2 border-ink/10">
                  <EventPoster event={event} className="h-full w-full" compact />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-extrabold leading-snug text-ink">
                    {event.name}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-ink/50">
                    {formatMonth(event.dateTime)} {formatDay(event.dateTime)} ·{' '}
                    {formatTime(event.dateTime)}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t-2 border-dashed border-ink/15 pt-4">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/40">
                  Your seats
                </p>

                {selected.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {seatNumbers.map((id) => (
                      <span
                        key={id}
                        className="rounded-md border-2 border-ink bg-mint px-1.5 py-0.5 text-[10px] font-extrabold text-ink"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs font-semibold text-ink/45">
                    Tap seats on the map to pick them.
                  </p>
                )}

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-ink/55">Tickets</span>
                  <div className="flex items-center gap-1.5 rounded-full border-2 border-ink/10 bg-canvas p-1">
                    <button
                      type="button"
                      onClick={removeSeat}
                      disabled={selected.length === 0}
                      className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink hover:bg-sun disabled:pointer-events-none disabled:opacity-40"
                      aria-label="Remove one ticket"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-base font-extrabold text-ink">
                      {selected.length}
                    </span>
                    <button
                      type="button"
                      onClick={addSeat}
                      disabled={selected.length >= maxSelectable}
                      className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink hover:bg-sun disabled:pointer-events-none disabled:opacity-40"
                      aria-label="Add one ticket"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-1.5 text-[10px] font-semibold text-ink/40">
                  Up to {maxSelectable} seats · {formatPrice(event.ticketPrice)} each
                </p>
              </div>

              <div className="mt-4 flex items-end justify-between border-t-2 border-dashed border-ink/15 pt-3">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/40">
                    Total
                  </p>
                  <p className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
                    {formatPrice(total)}
                  </p>
                </div>
                <ShieldCheck className="h-5 w-5 text-sage" aria-label="Secure booking" />
              </div>

              {error && (
                <p className="mt-3 rounded-xl border-2 border-brand/25 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-dark">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => setStep('payment')}
                disabled={selected.length === 0}
                className="btn-primary mt-4 w-full justify-center disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
              >
                Proceed to pay
              </button>
            </div>
          </aside>
        </div>
      )}

      {step === 'payment' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setStep('seats')}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-ink/50 transition hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to seats
            </button>

            <div className="mt-4 rounded-[1.5rem] border-2 border-ink/10 bg-white p-4 sm:p-5">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/40">
                Pay with
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMethod('upi')}
                  className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${
                    method === 'upi'
                      ? 'border-ink bg-sun shadow-[2px_3px_0_#1a1712]'
                      : 'border-ink/15 bg-white hover:border-ink/40'
                  }`}
                  aria-pressed={method === 'upi'}
                >
                  <Smartphone className="h-5 w-5 shrink-0 text-ink" />
                  <span>
                    <span className="block text-sm font-extrabold text-ink">UPI</span>
                    <span className="block text-[10px] font-bold text-ink/50">
                      GPay, PhonePe, Paytm
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('card')}
                  className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${
                    method === 'card'
                      ? 'border-ink bg-sun shadow-[2px_3px_0_#1a1712]'
                      : 'border-ink/15 bg-white hover:border-ink/40'
                  }`}
                  aria-pressed={method === 'card'}
                >
                  <CreditCard className="h-5 w-5 shrink-0 text-ink" />
                  <span>
                    <span className="block text-sm font-extrabold text-ink">Card</span>
                    <span className="block text-[10px] font-bold text-ink/50">
                      Credit or debit
                    </span>
                  </span>
                </button>
              </div>

              <div className="mt-4 rounded-xl border-2 border-dashed border-ink/15 bg-cream/60 px-4 py-3">
                <p className="text-[11px] font-bold leading-5 text-ink/55">
                  {method === 'upi'
                    ? 'You will be redirected to your UPI app to approve the payment.'
                    : 'Your card details are entered on the next screen.'}{' '}
                  This is a demo checkout — no money is charged and no payment details are stored.
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-ink/10 bg-white px-4 py-3">
                <div className="flex items-center justify-between text-xs font-bold text-ink/55">
                  <span>{selected.length} ticket{selected.length === 1 ? '' : 's'}</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs font-bold text-ink/40">
                  <span>Convenience fee</span>
                  <span>{formatPrice(0)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t-2 border-dashed border-ink/10 pt-2 text-sm font-extrabold text-ink">
                  <span>Total to pay</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {error && (
                <p className="mt-3 rounded-xl border-2 border-brand/25 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand-dark">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={pay}
                disabled={submitting || selected.length === 0}
                className="btn-primary mt-4 w-full justify-center disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
              >
                {submitting ? (
                  <>
                    <Spinner className="h-4 w-4" /> Processing payment…
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" /> Pay {formatPrice(total)}
                  </>
                )}
              </button>

              <p className="mt-2 text-center text-[10px] font-bold text-ink/40">
                Seats are held only once the payment completes.
              </p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-0 lg:self-start">
            <div className="rounded-[1.5rem] border-2 border-ink bg-white p-4 shadow-[4px_5px_0_#1a1712]">
              <div className="flex items-center gap-3">
                <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg border-2 border-ink/10">
                  <EventPoster event={event} className="h-full w-full" compact />
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-extrabold leading-snug text-ink">
                    {event.name}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold text-ink/50">
                    {formatMonth(event.dateTime)} {formatDay(event.dateTime)} ·{' '}
                    {formatTime(event.dateTime)}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t-2 border-dashed border-ink/15 pt-3 text-[11px] font-bold text-ink/55">
                <p className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/35" />
                  {event.venue}, {event.city}
                </p>
                <p className="mt-1.5 flex items-start gap-1.5">
                  <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/35" />
                  Seats {seatNumbers.join(', ') || '—'}
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {step === 'done' && booking && (
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-lime shadow-[3px_4px_0_#1a1712]">
            <CheckCircle2 className="h-8 w-8 text-ink" />
          </div>

          <h3 className="heading-md mt-4">Seats booked!</h3>
          <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
            {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} for{' '}
            <span className="font-extrabold text-ink">{event.name}</span> on{' '}
            {formatLongDate(event.dateTime)} at {formatTime(event.dateTime)}.
          </p>

          <div className="mt-5 rounded-[1.5rem] border-2 border-ink bg-white p-4 text-left shadow-[4px_5px_0_#1a1712]">
            <div className="flex items-center justify-between border-b-2 border-dashed border-ink/10 pb-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/40">
                  Booking reference
                </p>
                <p className="mt-0.5 font-mono text-sm font-extrabold text-ink">
                  #{booking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <span className="rounded-full border-2 border-sage/20 bg-sage-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-sage">
                {booking.status}
              </span>
            </div>

            <div className="mt-3 grid gap-2 text-xs font-bold text-ink/60 sm:grid-cols-2">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-ink/35" />
                {event.venue}, {event.city}
              </p>
              <p className="flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-ink/35" />
                Seats {seatNumbers.join(', ')}
              </p>
              <p className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-ink/35" />
                {formatLongDate(event.dateTime)}
              </p>
              <p className="flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5 text-ink/35" />
                {formatTime(event.dateTime)}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t-2 border-dashed border-ink/10 pt-3">
              <span className="text-xs font-bold text-ink/55">Paid</span>
              <span className="text-lg font-extrabold text-ink">
                {formatPrice(booking.totalPrice)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button type="button" onClick={onClose} className="btn-secondary justify-center">
              Keep browsing
            </button>
            <button type="button" onClick={goToBookings} className="btn-primary justify-center">
              <Ticket className="h-4 w-4" /> View my bookings
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
