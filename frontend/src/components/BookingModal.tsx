import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { bookingsApi } from '../api/services';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { Booking, Event } from '../types';
import {
  formatDateTime,
  formatPrice,
  formatTime,
  seatsLabel,
} from '../utils/format';
import { CategoryArtwork } from './CategoryArtwork';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

interface BookingModalProps {
  event: Event | null;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

export const BookingModal = ({ event, onClose, onBooked }: BookingModalProps) => {
  const { toast } = useToast();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setTickets(1);
    setError('');
    setSubmitting(false);
  }, [event?.id]);

  const total = useMemo(
    () => (event ? event.ticketPrice * tickets : 0),
    [event, tickets],
  );

  if (!event) return null;

  const maximum = Math.max(1, event.seatsAvailable);

  const changeTickets = (next: number) => {
    setError('');
    setTickets(Math.min(maximum, Math.max(1, Math.floor(next) || 1)));
  };

  const handleBook = async () => {
    if (tickets < 1 || tickets > event.seatsAvailable) {
      setError(`Choose between 1 and ${event.seatsAvailable} tickets.`);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const booking = await bookingsApi.create(event.id, tickets);
      toast(`You booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name}.`, 'success');
      onBooked(booking);
      onClose();
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not complete this booking.');
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(event)}
      onClose={submitting ? () => undefined : onClose}
      title="Book your tickets"
      description="Choose how many seats you want. Your total updates instantly."
      maxWidth="max-w-2xl"
    >
      <div className="overflow-hidden rounded-[1.5rem] border-2 border-ink bg-white">
        <CategoryArtwork
          category={event.category}
          code={event.code}
          className="h-32 w-full"
          compact
        />

        <div className="p-5">
          <h3 className="text-xl font-extrabold leading-tight tracking-[-0.02em] text-ink">
            {event.name}
          </h3>
          <div className="mt-3 grid gap-2 text-sm font-semibold text-ink/55 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brand" />
              {formatDateTime(event.dateTime)}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand" />
              {event.venue}
            </p>
            <p className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-brand" />
              Doors open at {formatTime(event.dateTime)}
            </p>
            <p className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-brand" />
              {seatsLabel(event.seatsAvailable)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-[1.5rem] border-2 border-ink bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink/45">
              Number of tickets
            </p>
            <p className="mt-1 text-xs font-semibold text-ink/55">
              {formatPrice(event.ticketPrice)} each
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border-2 border-ink/10 bg-canvas p-1.5">
            <button
              type="button"
              onClick={() => changeTickets(tickets - 1)}
              disabled={tickets <= 1}
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink hover:bg-sun disabled:pointer-events-none disabled:opacity-40"
              aria-label="Remove one ticket"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={1}
              max={maximum}
              value={tickets}
              onChange={(event_) => changeTickets(Number(event_.target.value))}
              className="w-12 bg-transparent text-center text-xl font-extrabold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              aria-label="Ticket quantity"
            />
            <button
              type="button"
              onClick={() => changeTickets(tickets + 1)}
              disabled={tickets >= maximum}
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink/10 bg-white text-ink transition hover:border-ink hover:bg-sun disabled:pointer-events-none disabled:opacity-40"
              aria-label="Add one ticket"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-ink/15 pt-4">
          <div>
            <p className="text-xs font-bold text-ink/50">Total to pay</p>
            <p className="text-3xl font-extrabold tracking-[-0.03em] text-ink">{formatPrice(total)}</p>
          </div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-sage">
            <ShieldCheck className="h-4 w-4" />
            Free cancellation before start
          </p>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border-2 border-brand/25 bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleBook}
          disabled={submitting || event.seatsAvailable === 0}
          className="btn-primary mt-5 w-full"
        >
          {submitting ? (
            <>
              <Spinner className="h-4 w-4" /> Reserving your seats…
            </>
          ) : (
            <>
              <Ticket className="h-4 w-4" /> Confirm booking · {formatPrice(total)}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};
