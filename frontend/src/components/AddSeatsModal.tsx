import { FormEvent, useEffect, useState } from 'react';
import { PlusCircle, Ticket } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import type { Event } from '../types';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

interface AddSeatsModalProps {
  event: Event | null;
  onClose: () => void;
  onSaved: (event: Event) => void;
}

export const AddSeatsModal = ({ event, onClose, onSaved }: AddSeatsModalProps) => {
  const { toast } = useToast();
  const [seats, setSeats] = useState('50');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (event) {
      setSeats('50');
      setError('');
      setSubmitting(false);
    }
  }, [event]);

  if (!event) return null;

  const amount = Number(seats);
  const preview = Number.isFinite(amount) && amount > 0
    ? event.seatsAvailable + Math.floor(amount)
    : event.seatsAvailable;

  const handleSubmit = async (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    setError('');

    if (!Number.isInteger(amount) || amount < 1) {
      setError('Enter a whole number of seats to add.');
      return;
    }

    setSubmitting(true);

    try {
      const updated = await eventsApi.addSeats(event.id, amount);
      toast(`${amount} seat${amount > 1 ? 's' : ''} added to ${event.name}.`, 'success');
      onSaved(updated);
      onClose();
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'Could not add seats.');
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
      title="Add seats"
      description="Increase availability without changing the event details."
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit}>
        <div className="rounded-2xl border-2 border-ink bg-white p-4">
          <p className="text-xl font-extrabold leading-tight tracking-[-0.02em] text-ink">{event.name}</p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink/55">
            <Ticket className="h-4 w-4 text-brand" />
            {event.seatsAvailable} seats currently available
          </p>
        </div>

        <label className="mt-5 block">
          <span className="field-label">Seats to add</span>
          <input
            type="number"
            min={1}
            step="1"
            value={seats}
            onChange={(inputEvent) => setSeats(inputEvent.target.value)}
            className="field-input text-lg font-extrabold"
            required
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-2">
          {[10, 25, 50, 100].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => setSeats(String(quick))}
              className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                seats === String(quick)
                  ? 'border-ink bg-sun text-ink'
                  : 'border-ink/10 bg-white text-ink/55 hover:border-ink hover:text-ink'
              }`}
            >
              +{quick}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl border-2 border-sage/15 bg-sage-soft px-4 py-3">
          <p className="text-xs font-extrabold text-sage">New availability</p>
          <p className="text-lg font-extrabold text-sage">{preview} seats</p>
        </div>

        {error && (
          <p className="mt-4 rounded-xl border-2 border-brand/25 bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark">
            {error}
          </p>
        )}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-sun flex-1">
            {submitting ? (
              <>
                <Spinner className="h-4 w-4" /> Adding…
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" /> Add {Number.isFinite(amount) && amount > 0 ? amount : ''} seats
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};
