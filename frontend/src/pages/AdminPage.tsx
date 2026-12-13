import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Cpu,
  Drama,
  IndianRupee,
  Layers3,
  MapPin,
  Music2,
  Pencil,
  Plus,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Trophy,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { BookingFlow } from '../components/BookingFlow';
import { EventFormModal } from '../components/EventFormModal';
import { Modal } from '../components/Modal';
import { PageLoader, Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Booking, Event } from '../types';
import {
  formatDateTime,
  formatPrice,
  seatsLabel,
} from '../utils/format';

const categoryStyles: Record<string, { tile: string; icon: LucideIcon }> = {
  concert: { tile: 'bg-sun', icon: Music2 },
  conference: { tile: 'bg-mint', icon: Cpu },
  sports: { tile: 'bg-lime', icon: Trophy },
  theatre: { tile: 'bg-[#f6a8a0]', icon: Drama },
  food: { tile: 'bg-[#f8c98b]', icon: UtensilsCrossed },
  workshop: { tile: 'bg-grape-soft', icon: Layers3 },
  business: { tile: 'bg-grape-soft', icon: Sparkles },
};

const getCategoryStyle = (category: string) => {
  const key = category.toLowerCase();
  return (
    Object.entries(categoryStyles).find(([name]) => key.includes(name))?.[1] ??
    categoryStyles.business
  );
};

const sortByDate = (items: Event[]) =>
  [...items].sort(
    (first, second) =>
      new Date(first.dateTime).getTime() - new Date(second.dateTime).getTime(),
  );

export const AdminPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [seatTarget, setSeatTarget] = useState<Event | null>(null);
  const [bookingTarget, setBookingTarget] = useState<Event | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      setEvents(sortByDate(await eventsApi.list()));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load the event catalogue.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return events;
    return events.filter((event) =>
      [event.name, event.code, event.venue, event.category]
        .join(' ')
        .toLowerCase()
        .includes(search),
    );
  }, [events, query]);

  const stats = useMemo(() => {
    const seats = events.reduce((sum, event) => sum + event.seatsAvailable, 0);
    const soldOut = events.filter((event) => event.seatsAvailable === 0).length;
    const categories = new Set(events.map((event) => event.category)).size;
    return [
      {
        label: 'Live events',
        value: events.length,
        caption: 'in the upcoming catalogue',
        icon: Ticket,
        tone: 'bg-sun',
      },
      {
        label: 'Seats available',
        value: seats.toLocaleString('en-IN'),
        caption: 'across all events',
        icon: Users,
        tone: 'bg-mint',
      },
      {
        label: 'Sold out',
        value: soldOut,
        caption: 'events need more seats',
        icon: ShieldCheck,
        tone: 'bg-lime',
      },
      {
        label: 'Categories',
        value: categories,
        caption: 'vibes on offer',
        icon: Layers3,
        tone: 'bg-grape-soft',
      },
    ];
  }, [events]);

  const handleSaved = (saved: Event) => {
    setEvents((current) => {
      const exists = current.some((event) => event.id === saved.id);
      const next = exists
        ? current.map((event) => (event.id === saved.id ? saved : event))
        : [...current, saved];
      return sortByDate(next);
    });
  };

  const handleBooked = (booking: Booking) => {
    handleSaved(booking.event);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await eventsApi.remove(deleteTarget.id);
      setEvents((current) =>
        current.filter((event) => event.id !== deleteTarget.id),
      );
      toast(`${deleteTarget.name} was removed from the catalogue.`, 'success');
      setDeleteTarget(null);
    } catch (requestError) {
      toast(
        getApiErrorMessage(requestError, 'Could not delete this event.'),
        'error',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container-page pb-10 pt-28 sm:pb-14 sm:pt-32">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Admin studio
          </p>
          <h1 className="heading-lg mt-3">Run the room.</h1>
          <p className="mt-3 max-w-xl text-sm font-semibold leading-6 text-ink/55">
            Welcome back, {user?.name.split(' ')[0]}. Create events, keep details
            sharp, and open up more seats when demand climbs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadEvents()}
            disabled={loading}
            className="btn-secondary"
          >
            {loading ? <Spinner className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-sun"
          >
            <Plus className="h-4 w-4" />
            Create event
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`flex items-center gap-4 rounded-2xl border-2 border-ink p-4 shadow-[3px_4px_0_#1a1712] ${stat.tone}`}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-ink bg-white/80">
              <stat.icon className="h-5 w-5 text-ink" />
            </span>
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink/55">
                {stat.label}
              </p>
              <p className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
                {stat.value}
              </p>
              <p className="text-[10px] font-bold text-ink/50">{stat.caption}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-[1.75rem] border-2 border-ink bg-white shadow-[5px_6px_0_#1a1712]">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-ink/10 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink">Upcoming catalogue</h2>
            <p className="mt-1 text-xs font-bold text-ink/50">
              {filtered.length} of {events.length} events
            </p>
          </div>

          <label className="flex items-center gap-2 rounded-full border-2 border-ink/10 bg-canvas px-4 py-2.5 sm:w-72">
            <Search className="h-4 w-4 text-ink/35" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search events, codes, venues…"
              className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none placeholder:font-medium placeholder:text-ink/40"
              aria-label="Search the admin catalogue"
            />
          </label>
        </div>

        {loading ? (
          <PageLoader />
        ) : error ? (
          <div className="p-8 text-center">
            <p className="heading-md text-brand-dark">Catalogue unavailable.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadEvents()} className="btn-secondary mt-5">
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-sun">
              <Ticket className="h-7 w-7" />
            </div>
            <h3 className="heading-md mt-5">
              {events.length === 0 ? 'The stage is empty.' : 'No events match that search.'}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
              {events.length === 0
                ? 'Create your first event and it will appear on the public catalogue immediately.'
                : 'Try a different event name, code, venue, or category.'}
            </p>
            {events.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
                className="btn-sun mt-6"
              >
                <Plus className="h-4 w-4" /> Create the first event
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[920px] text-left">
                <thead>
                  <tr className="border-b-2 border-ink/10 bg-cream text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink/55">
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-4 py-3.5">Date & time</th>
                    <th className="px-4 py-3.5">Venue</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Seats</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {filtered.map((event) => {
                    const style = getCategoryStyle(event.category);
                    return (
                      <tr key={event.id} className="group transition hover:bg-sun/10">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className={`grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink ${style.tile}`}>
                              {event.imageUrl ? (
                                <img
                                  src={event.imageUrl}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <style.icon className="h-5 w-5 text-ink" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-[18rem] truncate text-sm font-extrabold text-ink">
                                {event.name}
                              </p>
                              <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink/45">
                                {event.code} · {event.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs font-bold text-ink/55">
                          {formatDateTime(event.dateTime)}
                        </td>
                        <td className="max-w-[12rem] truncate px-4 py-4 text-xs font-bold text-ink/55">
                          {event.venue}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-sm font-extrabold text-ink">
                          {formatPrice(event.ticketPrice)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={`rounded-full border-2 px-2.5 py-1 text-[10px] font-extrabold ${
                              event.seatsAvailable === 0
                                ? 'border-brand/30 bg-brand-soft text-brand-dark'
                                : event.seatsAvailable <= 10
                                  ? 'border-sun-deep/30 bg-sun-soft text-ink'
                                  : 'border-sage/20 bg-sage-soft text-sage'
                            }`}
                          >
                            {seatsLabel(event.seatsAvailable)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setBookingTarget(event)}
                              disabled={event.seatsAvailable === 0}
                              className="grid h-9 w-9 place-items-center rounded-full text-sun-deep transition hover:bg-sun-soft disabled:pointer-events-none disabled:opacity-35"
                              title="Book tickets for yourself"
                              aria-label={`Book tickets for ${event.name}`}
                            >
                              <Ticket className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(event);
                                setFormOpen(true);
                              }}
                              className="grid h-9 w-9 place-items-center rounded-full text-ink/50 transition hover:bg-cream hover:text-ink"
                              title="Edit event"
                              aria-label={`Edit ${event.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSeatTarget(event)}
                              className="grid h-9 w-9 place-items-center rounded-full text-sage transition hover:bg-sage-soft"
                              title="Add seats"
                              aria-label={`Add seats to ${event.name}`}
                            >
                              <PlusCircle className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(event)}
                              className="grid h-9 w-9 place-items-center rounded-full text-brand transition hover:bg-brand-soft"
                              title="Delete event"
                              aria-label={`Delete ${event.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink/5 lg:hidden">
              {filtered.map((event) => {
                const style = getCategoryStyle(event.category);
                return (
                  <div key={event.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <span className={`grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink ${style.tile}`}>
                        {event.imageUrl ? (
                          <img
                            src={event.imageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <style.icon className="h-5 w-5 text-ink" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand">
                          {event.code} · {event.category}
                        </p>
                        <h3 className="mt-0.5 text-xl font-extrabold leading-tight tracking-[-0.02em] text-ink">
                          {event.name}
                        </h3>
                        <div className="mt-2 space-y-1 text-xs font-bold text-ink/55">
                          <p className="flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5 text-ink/35" />
                            {formatDateTime(event.dateTime)}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-ink/35" />
                            {event.venue}
                          </p>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-ink/10 bg-cream px-2.5 py-1 text-[10px] font-extrabold text-ink">
                            <IndianRupee className="mr-0.5 inline h-3 w-3" />
                            {formatPrice(event.ticketPrice)}
                          </span>
                          <span
                            className={`rounded-full border-2 px-2.5 py-1 text-[10px] font-extrabold ${
                              event.seatsAvailable === 0
                                ? 'border-brand/30 bg-brand-soft text-brand-dark'
                                : event.seatsAvailable <= 10
                                  ? 'border-sun-deep/30 bg-sun-soft text-ink'
                                  : 'border-sage/20 bg-sage-soft text-sage'
                            }`}
                          >
                            {seatsLabel(event.seatsAvailable)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingTarget(event)}
                        disabled={event.seatsAvailable === 0}
                        className="btn-secondary px-3 py-2 text-xs text-sun-deep disabled:pointer-events-none disabled:opacity-40"
                      >
                        <Ticket className="h-3.5 w-3.5" /> Book
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(event);
                          setFormOpen(true);
                        }}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setSeatTarget(event)}
                        className="btn-secondary px-3 py-2 text-xs text-sage"
                      >
                        <PlusCircle className="h-3.5 w-3.5" /> Seats
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(event)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-brand/30 bg-brand-soft px-3 py-2 text-xs font-extrabold text-brand-dark"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border-2 border-ink/10 bg-paper px-5 py-4 text-xs text-ink/55 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 font-bold">
          <ShieldCheck className="h-4 w-4 text-sage" />
          Admin actions are protected by JWT authentication and role checks.
        </p>
        <a
          href="/"
          className="inline-flex items-center gap-1 font-extrabold text-ink transition hover:text-brand"
        >
          View public catalogue <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <EventFormModal
        open={formOpen}
        event={editing}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <AddSeatsModal
        event={seatTarget}
        onClose={() => setSeatTarget(null)}
        onSaved={handleSaved}
      />

      <BookingFlow
        event={bookingTarget}
        onClose={() => setBookingTarget(null)}
        onBooked={handleBooked}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={deleting ? () => undefined : () => setDeleteTarget(null)}
        title="Delete this event?"
        description="This permanently removes the event from the catalogue. This action cannot be undone."
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div>
            <div className="rounded-2xl border-2 border-brand/25 bg-brand-soft p-4">
              <p className="text-xl font-extrabold leading-tight text-ink">
                {deleteTarget.name}
              </p>
              <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.1em] text-brand-dark">
                {deleteTarget.code}
              </p>
              <p className="mt-2 text-sm font-semibold text-ink/60">
                {formatDateTime(deleteTarget.dateTime)} · {deleteTarget.venue}
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="btn-secondary flex-1"
              >
                Keep event
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink bg-brand px-6 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark disabled:opacity-60"
              >
                {deleting ? <Spinner className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                {deleting ? 'Deleting…' : 'Delete event'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
