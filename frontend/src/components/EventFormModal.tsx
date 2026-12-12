import { FormEvent, useEffect, useState } from 'react';
import { CalendarDays, MapPin, Save, Ticket } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import type { Event, EventInput, EventUpdateInput } from '../types';
import { toDateTimeLocal } from '../utils/format';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

const eventCategories = [
  'Concert',
  'Conference',
  'Sports',
  'Theatre',
  'Food',
  'Workshop',
  'Business',
];

interface EventFormModalProps {
  open: boolean;
  event: Event | null;
  onClose: () => void;
  onSaved: (event: Event) => void;
}

const defaultStart = () => {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  date.setHours(19, 0, 0, 0);
  return toDateTimeLocal(date);
};

export const EventFormModal = ({
  open,
  event,
  onClose,
  onSaved,
}: EventFormModalProps) => {
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [category, setCategory] = useState('Concert');
  const [dateTime, setDateTime] = useState(defaultStart);
  const [ticketPrice, setTicketPrice] = useState('999');
  const [seatsAvailable, setSeatsAvailable] = useState('100');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (event) {
      setCode(event.code);
      setName(event.name);
      setVenue(event.venue);
      setCity(event.city);
      setCategory(event.category);
      setDateTime(toDateTimeLocal(event.dateTime));
      setTicketPrice(String(event.ticketPrice));
      setSeatsAvailable(String(event.seatsAvailable));
    } else {
      setCode('');
      setName('');
      setVenue('');
      setCity('Mumbai');
      setCategory('Concert');
      setDateTime(defaultStart());
      setTicketPrice('999');
      setSeatsAvailable('100');
    }

    setError('');
    setSubmitting(false);
  }, [open, event]);

  const handleSubmit = async (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    setError('');

    const price = Number(ticketPrice);
    const seats = Number(seatsAvailable);

    if (!Number.isFinite(price) || price < 0) {
      setError('Ticket price must be zero or more.');
      return;
    }

    if (!event && (!Number.isInteger(seats) || seats < 1)) {
      setError('Seats available must be a whole number of at least 1.');
      return;
    }

    const isoDate = new Date(dateTime).toISOString();
    if (new Date(isoDate) <= new Date()) {
      setError('Event date and time must be in the future.');
      return;
    }

    const updatePayload: EventUpdateInput = {
      code: code.trim(),
      name: name.trim(),
      venue: venue.trim(),
      city: city.trim(),
      category,
      dateTime: isoDate,
      ticketPrice: price,
    };

    setSubmitting(true);

    try {
      const saved = event
        ? await eventsApi.update(event.id, updatePayload)
        : await eventsApi.create({
            ...updatePayload,
            seatsAvailable: seats,
          } as EventInput);

      toast(
        event ? 'Event details updated.' : 'New event added to the catalogue.',
        'success',
      );
      onSaved(saved);
      onClose();
    } catch (requestError) {
      const message = getApiErrorMessage(
        requestError,
        event ? 'Could not update this event.' : 'Could not create this event.',
      );
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={submitting ? () => undefined : onClose}
      title={event ? 'Edit event' : 'Create a new event'}
      description={
        event
          ? 'Update the public details. Seat additions are handled separately.'
          : 'Add an experience to the EventHub catalogue. Event codes must be unique.'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[0.8fr_1.2fr]">
          <label className="block">
            <span className="field-label">Event code</span>
            <input
              value={code}
              onChange={(inputEvent) => setCode(inputEvent.target.value.toUpperCase())}
              className="field-input font-bold uppercase tracking-wide"
              placeholder="MUSIC-2026"
              minLength={2}
              maxLength={30}
              pattern="[A-Za-z0-9_-]+"
              title="Letters, numbers, dashes and underscores only"
              required
            />
          </label>

          <label className="block">
            <span className="field-label">Event name</span>
            <input
              value={name}
              onChange={(inputEvent) => setName(inputEvent.target.value)}
              className="field-input"
              placeholder="The Midnight Tour"
              minLength={3}
              maxLength={150}
              required
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand" /> Venue
            </span>
            <input
              value={venue}
              onChange={(inputEvent) => setVenue(inputEvent.target.value)}
              className="field-input"
              placeholder="Skyline Amphitheatre"
              minLength={2}
              maxLength={150}
              required
            />
          </label>

          <label className="block">
            <span className="field-label flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand" /> City
            </span>
            <input
              value={city}
              onChange={(inputEvent) => setCity(inputEvent.target.value)}
              className="field-input"
              placeholder="Mumbai"
              minLength={2}
              maxLength={80}
              required
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label flex items-center gap-1.5">
              <Ticket className="h-3.5 w-3.5 text-brand" /> Category
            </span>
            <select
              value={category}
              onChange={(inputEvent) => setCategory(inputEvent.target.value)}
              className="field-input"
              required
            >
              {eventCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="field-label flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-brand" /> Date and time
            </span>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(inputEvent) => setDateTime(inputEvent.target.value)}
              className="field-input"
              required
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">Ticket price (₹)</span>
            <input
              type="number"
              min={0}
              step="1"
              value={ticketPrice}
              onChange={(inputEvent) => setTicketPrice(inputEvent.target.value)}
              className="field-input"
              required
            />
          </label>

          <label className="block">
            <span className="field-label">Seats available</span>
            <input
              type="number"
              min={1}
              step="1"
              value={seatsAvailable}
              onChange={(inputEvent) => setSeatsAvailable(inputEvent.target.value)}
              className="field-input disabled:bg-ink/5 disabled:text-ink-muted"
              disabled={Boolean(event)}
              required
            />
            {event && (
              <span className="mt-1.5 block text-[11px] font-medium text-ink-muted">
                Use “Add seats” to increase availability.
              </span>
            )}
          </label>
        </div>

        {error && (
          <p className="rounded-xl border-2 border-brand/25 bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-dark">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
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
                <Spinner className="h-4 w-4" /> Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> {event ? 'Save changes' : 'Create event'}
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};
