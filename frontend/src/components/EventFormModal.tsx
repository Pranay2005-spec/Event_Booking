import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { CalendarDays, ImagePlus, MapPin, Mic2, Save, Ticket, Trash2, Undo2 } from 'lucide-react';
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
  const [artist, setArtist] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [category, setCategory] = useState('Concert');
  const [dateTime, setDateTime] = useState(defaultStart);
  const [ticketPrice, setTicketPrice] = useState('999');
  const [seatsAvailable, setSeatsAvailable] = useState('100');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [removePoster, setRemovePoster] = useState(false);
  const [imageError, setImageError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (event) {
      setCode(event.code);
      setName(event.name);
      setArtist(event.artist ?? '');
      setVenue(event.venue);
      setCity(event.city);
      setCategory(event.category);
      setDateTime(toDateTimeLocal(event.dateTime));
      setTicketPrice(String(event.ticketPrice));
      setSeatsAvailable(String(event.seatsAvailable));
    } else {
      setCode('');
      setName('');
      setArtist('');
      setVenue('');
      setCity('Mumbai');
      setCategory('Concert');
      setDateTime(defaultStart());
      setTicketPrice('999');
      setSeatsAvailable('100');
    }

    setError('');
    setSubmitting(false);
    setImageFile(null);
    setImagePreview('');
    setRemovePoster(false);
    setImageError('');
  }, [open, event]);

  // Release preview object URLs when they are replaced or the modal closes.
  useEffect(
    () => () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    },
    [imagePreview],
  );

  const handleImageChange = (inputEvent: ChangeEvent<HTMLInputElement>) => {
    const file = inputEvent.target.files?.[0];
    // Reset so picking the same file again still fires a change event.
    inputEvent.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Choose a JPEG, PNG, WebP or GIF image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError('Poster must be 5 MB or smaller.');
      return;
    }

    setImageError('');
    setRemovePoster(false);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearSelectedImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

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
      artist: artist.trim(),
      venue: venue.trim(),
      city: city.trim(),
      category,
      dateTime: isoDate,
      ticketPrice: price,
    };

    setSubmitting(true);

    try {
      let saved = event
        ? await eventsApi.update(event.id, updatePayload)
        : await eventsApi.create({
            ...updatePayload,
            seatsAvailable: seats,
          } as EventInput);

      if (imageFile) {
        saved = await eventsApi.uploadImage(saved.id, imageFile);
      } else if (removePoster && event?.imageUrl) {
        saved = await eventsApi.removeImage(saved.id);
      }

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

  const posterPreview =
    imagePreview || (!removePoster ? event?.imageUrl ?? '' : '');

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

        <label className="block">
          <span className="field-label flex items-center gap-1.5">
            <Mic2 className="h-3.5 w-3.5 text-brand" /> Artist / performer
          </span>
          <input
            value={artist}
            onChange={(inputEvent) => setArtist(inputEvent.target.value)}
            className="field-input"
            placeholder="DJ Astra & Friends"
            maxLength={120}
          />
        </label>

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

        <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-cream/60 p-4">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="h-32 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-ink/15 bg-white">
              {posterPreview ? (
                <img
                  src={posterPreview}
                  alt={event ? `${event.name} poster` : 'Poster preview'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="grid h-full place-items-center px-2 text-center text-[10px] font-bold text-ink/35">
                  No poster yet
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <span className="field-label flex items-center gap-1.5">
                <ImagePlus className="h-3.5 w-3.5 text-brand" /> Poster image
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                className="block w-full cursor-pointer text-xs font-semibold text-ink/60 file:mr-3 file:cursor-pointer file:rounded-full file:border-2 file:border-ink file:bg-sun file:px-3 file:py-1.5 file:text-xs file:font-extrabold file:text-ink hover:file:bg-sun-deep"
              />
              <p className="mt-1.5 text-[11px] font-medium text-ink-muted">
                Portrait posters (2:3) look best. JPEG, PNG, WebP or GIF up to 5 MB.
              </p>

              {imagePreview ? (
                <button
                  type="button"
                  onClick={clearSelectedImage}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-brand transition hover:text-brand-dark"
                >
                  <Undo2 className="h-3.5 w-3.5" /> Undo selection
                </button>
              ) : event?.imageUrl ? (
                removePoster ? (
                  <button
                    type="button"
                    onClick={() => setRemovePoster(false)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-sage transition hover:text-ink"
                  >
                    <Undo2 className="h-3.5 w-3.5" /> Keep current poster
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRemovePoster(true)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-brand transition hover:text-brand-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove current poster
                  </button>
                )
              ) : null}

              {imageError && (
                <p className="mt-1.5 text-[11px] font-bold text-brand-dark">{imageError}</p>
              )}
            </div>
          </div>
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
