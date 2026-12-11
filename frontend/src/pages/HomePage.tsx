import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Cpu,
  Drama,
  LayoutGrid,
  MapPin,
  Minus,
  Music2,
  Plus,
  Sparkles,
  Ticket,
  Trophy,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { BookingModal } from '../components/BookingModal';
import {
  CalendarDoodle,
  CrowdSilhouette,
  MegaphoneDoodle,
  SparkDoodle,
  Squiggle,
  StickerDoodle,
  TicketDoodle,
} from '../components/Doodles';
import { EventCard } from '../components/EventCard';
import {
  categories,
  emptyFilters,
  SearchFilters,
  type FilterFormState,
} from '../components/SearchFilters';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Booking, Event, EventFilters } from '../types';
import {
  formatDay,
  formatMonth,
  formatPrice,
  formatTime,
  isPast,
  toIsoDate,
} from '../utils/format';

const toApiFilters = (form: FilterFormState): EventFilters => {
  const filters: EventFilters = {};

  if (form.name.trim()) filters.name = form.name.trim();
  if (form.venue.trim()) filters.venue = form.venue.trim();
  if (form.category) filters.category = form.category;
  if (form.startDate) filters.startDate = toIsoDate(form.startDate);
  if (form.endDate) filters.endDate = toIsoDate(form.endDate);

  const minPrice = Number(form.minPrice);
  const maxPrice = Number(form.maxPrice);
  if (form.minPrice !== '' && Number.isFinite(minPrice)) filters.minPrice = minPrice;
  if (form.maxPrice !== '' && Number.isFinite(maxPrice)) filters.maxPrice = maxPrice;

  return filters;
};

const categoryTiles: {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
}[] = [
  { label: 'Music concerts', value: 'Concert', icon: Music2, color: '#ef5b45' },
  { label: 'Theatre & arts', value: 'Theatre', icon: Drama, color: '#6c5ce7' },
  { label: 'Sports events', value: 'Sports', icon: Trophy, color: '#1f8a7a' },
  { label: 'Food & festivals', value: 'Food', icon: UtensilsCrossed, color: '#e9ae1b' },
  { label: 'Conferences', value: 'Conference', icon: Cpu, color: '#2f7f75' },
  { label: 'Workshops', value: 'Workshop', icon: Sparkles, color: '#ef5b45' },
  { label: 'Business meets', value: 'Business', icon: BriefcaseBusiness, color: '#6c5ce7' },
];

const faqs = [
  {
    question: 'How do I book an event ticket online?',
    answer:
      'Pick an event, hit “Book tickets”, choose how many seats you need and confirm. Your seats are reserved instantly and the booking appears in My bookings.',
  },
  {
    question: 'Can I cancel my ticket after booking?',
    answer:
      'Yes — open My bookings and cancel any confirmed booking before the event starts. The seats return to the pool automatically and the booking is marked cancelled.',
  },
  {
    question: 'How do I know my ticket is confirmed?',
    answer:
      'Every successful booking gets a CONFIRMED status and a booking reference. You can see it any time on the My bookings page.',
  },
  {
    question: 'Can I book more seats than are available?',
    answer:
      'No. The system checks availability at the moment of booking, so you can never take more seats than the venue has left.',
  },
  {
    question: 'What if I cannot find my confirmation?',
    answer:
      'Head to My bookings — every ticket you book is stored there with its event details, ticket count and total paid.',
  },
];

const Countdown = ({ target }: { target: string }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const diff = Math.max(0, new Date(target).getTime() - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  const parts =
    days > 0
      ? [
          { value: days, label: 'Days' },
          { value: hours, label: 'Hours' },
          { value: minutes, label: 'Mins' },
        ]
      : [
          { value: hours, label: 'Hours' },
          { value: minutes, label: 'Mins' },
          { value: seconds, label: 'Secs' },
        ];

  return (
    <div className="flex items-end gap-2">
      {parts.map((part) => (
        <div key={part.label} className="text-center">
          <p className="min-w-[2.1rem] rounded-lg border-2 border-ink bg-sun px-1.5 py-0.5 text-sm font-extrabold leading-tight text-ink">
            {String(part.value).padStart(2, '0')}
          </p>
          <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-ink/50">
            {part.label}
          </p>
        </div>
      ))}
    </div>
  );
};

export const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [events, setEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState<FilterFormState>(emptyFilters);
  const [selected, setSelected] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [soonWindow, setSoonWindow] = useState<'all' | 'today' | 'tomorrow' | 'weekend'>('all');
  const [openFaq, setOpenFaq] = useState(0);

  const loadEvents = async (nextFilters: FilterFormState = emptyFilters) => {
    setLoading(true);
    setError('');

    try {
      const apiFilters = toApiFilters(nextFilters);
      const hasFilters = Object.keys(apiFilters).length > 0;
      const data = hasFilters
        ? await eventsApi.search(apiFilters)
        : await eventsApi.list();
      setEvents(data);
      setSearched(hasFilters);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load events right now.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const handleBook = (event: Event) => {
    if (!isAuthenticated) {
      toast('Sign in to reserve your seats.', 'info');
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }

    if (event.seatsAvailable === 0) {
      toast('This event is sold out.', 'error');
      return;
    }

    setSelected(event);
  };

  const handleBooked = (booking: Booking) => {
    setEvents((current) =>
      current.map((event) => (event.id === booking.event.id ? booking.event : event)),
    );
  };

  const handleCategory = (category: string) => {
    const next = { ...filters, category };
    setFilters(next);
    void loadEvents(next);
    window.setTimeout(() => {
      document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleSearch = () => {
    void loadEvents(filters);
    window.setTimeout(() => {
      document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const soonEvents = useMemo(() => {
    const upcoming = events.filter((event) => !isPast(event.dateTime));
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayEnd = dayStart + 86_400_000;

    const inWindow = upcoming.filter((event) => {
      const time = new Date(event.dateTime).getTime();
      if (soonWindow === 'today') return time >= now.getTime() && time < dayEnd;
      if (soonWindow === 'tomorrow') return time >= dayEnd && time < dayEnd + 86_400_000;
      if (soonWindow === 'weekend') {
        const day = new Date(event.dateTime).getDay();
        return time < dayStart + 7 * 86_400_000 && (day === 0 || day === 6);
      }
      return true;
    });

    return (inWindow.length > 0 ? inWindow : upcoming).slice(0, 3);
  }, [events, soonWindow]);

  const totalSeats = events.reduce((sum, event) => sum + event.seatsAvailable, 0);
  const categoryCount = new Set(events.map((event) => event.category)).size;
  const activeCategory = filters.category;

  return (
    <>
      {/* HERO */}
      <section className="hero-sun relative overflow-hidden pb-10 text-ink">
        <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
          <TicketDoodle className="absolute left-[4%] top-[24%] w-48 -rotate-12 animate-float" />
          <CalendarDoodle className="absolute bottom-[16%] left-[7%] w-28 rotate-6 animate-wiggle" />
          <MegaphoneDoodle className="absolute right-[3%] top-[22%] w-52 rotate-2" />
          <StickerDoodle className="absolute bottom-[20%] right-[9%] w-24 rotate-12 animate-wiggle" />
          <SparkDoodle className="absolute left-[29%] top-[13%] w-12" />
          <SparkDoodle className="absolute right-[27%] bottom-[24%] w-9" />
          <span className="absolute left-[24%] top-[46%] h-3 w-3 rounded-full bg-brand" />
          <span className="absolute right-[22%] top-[12%] h-2.5 w-2.5 rounded-full bg-grape" />
        </div>

        <div className="container-page relative z-10 pt-12 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white/70 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              India&apos;s happiest ticket desk
            </span>

            <h1 className="heading-xl mt-6 text-balance">
              Your ultimate event destination
              <br className="hidden sm:block" /> Find, book &amp;{' '}
              <span className="relative inline-block">
                enjoy!
                <Squiggle className="absolute -bottom-2 left-0 h-3.5 w-full text-brand" />
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm font-semibold leading-6 text-ink/65 sm:text-base">
              Explore thousands of moments, from concerts to conferences. Secure
              your tickets today — see you in the front row.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-3xl">
            <SearchFilters
              value={filters}
              onChange={setFilters}
              onSubmit={handleSearch}
              onReset={() => {
                setFilters(emptyFilters);
                void loadEvents(emptyFilters);
              }}
              loading={loading}
            />
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
            <span className="chip">
              <CalendarDays className="h-3.5 w-3.5 text-brand" />
              {events.length} upcoming events
            </span>
            <span className="chip">
              <Users className="h-3.5 w-3.5 text-sage" />
              {totalSeats.toLocaleString('en-IN')} seats open
            </span>
            <span className="chip">
              <Zap className="h-3.5 w-3.5 text-grape" />
              {categoryCount || 4} categories
            </span>
            <span className="chip">
              <CheckCircle2 className="h-3.5 w-3.5 text-brand" />
              Instant confirmation
            </span>
          </div>
        </div>

        <CrowdSilhouette className="mt-8 h-20 w-full text-[#dba716] sm:h-24" />
      </section>

      {/* CATEGORY CIRCLES */}
      <section className="container-page pt-14 sm:pt-20">
        <div className="text-center">
          <p className="eyebrow justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Pick a vibe
          </p>
          <h2 className="heading-md mt-3 sm:text-4xl">Discover events you&apos;ll love</h2>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-7 sm:gap-x-8">
          <button
            type="button"
            onClick={() => handleCategory('')}
            className="group flex w-24 flex-col items-center gap-2.5"
          >
            <span
              className={`grid h-20 w-20 place-items-center rounded-full border-2 transition group-hover:-translate-y-1 sm:h-24 sm:w-24 ${
                activeCategory === ''
                  ? 'border-ink bg-sun shadow-[4px_5px_0_#1a1712]'
                  : 'border-ink/15 bg-cream group-hover:border-ink'
              }`}
            >
              <LayoutGrid className="h-8 w-8 text-ink" strokeWidth={1.7} />
            </span>
            <span className="text-center text-xs font-extrabold text-ink">All events</span>
          </button>

          {categoryTiles.map((tile) => (
            <button
              key={tile.value}
              type="button"
              onClick={() => handleCategory(tile.value)}
              className="group flex w-24 flex-col items-center gap-2.5"
            >
              <span
                className={`grid h-20 w-20 place-items-center rounded-full border-2 transition group-hover:-translate-y-1 sm:h-24 sm:w-24 ${
                  activeCategory === tile.value
                    ? 'border-ink bg-sun shadow-[4px_5px_0_#1a1712]'
                    : 'border-ink/15 bg-cream group-hover:border-ink'
                }`}
              >
                <tile.icon
                  className="h-9 w-9"
                  strokeWidth={1.6}
                  style={{ color: tile.color }}
                />
              </span>
              <span className="text-center text-xs font-extrabold leading-tight text-ink">
                {tile.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* TOP EVENTS */}
      <section id="events" className="container-page scroll-mt-24 pt-16 sm:pt-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              {searched ? 'Search results' : 'Happening soon'}
            </p>
            <h2 className="heading-lg mt-3">
              {searched ? 'Events that match your vibe' : 'Top events'}
            </h2>
          </div>
          <p className="max-w-sm text-sm font-semibold leading-6 text-ink/55 sm:text-right">
            {loading
              ? 'Finding the best seats in the house…'
              : `${events.length} experience${events.length === 1 ? '' : 's'} ready to book.`}
          </p>
        </div>

        <div className="hide-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => handleCategory('')}
            className={`shrink-0 rounded-full border-2 px-4 py-2 text-xs font-extrabold transition ${
              activeCategory === ''
                ? 'border-ink bg-ink text-white'
                : 'border-ink/10 bg-white text-ink/60 hover:border-ink hover:text-ink'
            }`}
          >
            All events
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategory(category)}
              className={`shrink-0 rounded-full border-2 px-4 py-2 text-xs font-extrabold transition ${
                activeCategory === category
                  ? 'border-ink bg-sun text-ink'
                  : 'border-ink/10 bg-white text-ink/60 hover:border-ink hover:text-ink'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card overflow-hidden">
                <div className="skeleton h-[190px] rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-3 w-20" />
                  <div className="skeleton h-6 w-4/5" />
                  <div className="skeleton h-4 w-2/3" />
                  <div className="flex justify-between pt-3">
                    <div className="skeleton h-8 w-24" />
                    <div className="skeleton h-9 w-24 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-[1.75rem] border-2 border-brand/30 bg-brand-soft p-8 text-center">
            <p className="heading-md text-brand-dark">The ticket desk is quiet.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadEvents(filters)} className="btn-secondary mt-5">
              <Spinner className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="mt-8 rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-sun">
              <Ticket className="h-7 w-7" />
            </div>
            <h3 className="heading-md mt-5">No matches just yet.</h3>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
              Try a broader search or clear the filters. There is always something
              worth stepping out for.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilters(emptyFilters);
                void loadEvents(emptyFilters);
              }}
              className="btn-primary mt-6"
            >
              Show all events
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {events.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} onBook={handleBook} />
            ))}
          </div>
        )}
      </section>

      {/* LIME BAND — EVENTS FOR YOU */}
      <section className="mt-20 bg-lime py-14 sm:py-16">
        <div className="container-page">
          <div className="text-center">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/55">
              Handpicked for you
            </p>
            <h2 className="heading-lg mt-2">Events for you</h2>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'today', label: 'Today' },
              { key: 'tomorrow', label: 'Tomorrow' },
              { key: 'weekend', label: 'This weekend' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSoonWindow(tab.key as typeof soonWindow)}
                className={`rounded-full border-2 px-4 py-1.5 text-xs font-extrabold transition ${
                  soonWindow === tab.key
                    ? 'border-ink bg-ink text-white'
                    : 'border-ink/20 bg-lime-soft/60 text-ink/70 hover:border-ink hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {soonEvents.length === 0 ? (
            <p className="mt-10 text-center text-sm font-bold text-ink/60">
              Nothing in this window yet — try “All”.
            </p>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {soonEvents.map((event) => (
                <article
                  key={event.id}
                  className="flex flex-col rounded-[1.5rem] border-2 border-ink bg-white p-4 shadow-[4px_5px_0_#1a1712]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand">
                        {event.category}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-lg font-extrabold leading-tight tracking-[-0.02em]">
                        {event.name}
                      </h3>
                    </div>
                    <span className="grid h-12 w-11 shrink-0 place-items-center rounded-lg border-2 border-ink bg-sun text-center">
                      <span className="text-[8px] font-extrabold uppercase text-ink/60">
                        {formatMonth(event.dateTime)}
                      </span>
                      <span className="-mt-1 text-lg font-extrabold leading-none">
                        {formatDay(event.dateTime)}
                      </span>
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs font-semibold leading-5 text-ink/55">
                    {event.venue} · {formatTime(event.dateTime)} ·{' '}
                    {formatPrice(event.ticketPrice)} per ticket
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-3 border-t-2 border-dashed border-ink/15 pt-3">
                    <div>
                      <p className="mb-1 text-[8px] font-extrabold uppercase tracking-[0.12em] text-ink/45">
                        Starts in
                      </p>
                      <Countdown target={event.dateTime} />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBook(event)}
                      disabled={event.seatsAvailable === 0 || isPast(event.dateTime)}
                      className="rounded-full border-2 border-ink bg-mint px-3.5 py-2 text-[11px] font-extrabold transition hover:-translate-y-0.5 hover:bg-[#5fd7c0] disabled:pointer-events-none disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
                    >
                      {event.seatsAvailable === 0 ? 'Sold out' : 'Book now'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* UPCOMING LIST */}
      <section className="bg-sand/70 py-14 sm:py-16">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Save the date
              </p>
              <h2 className="heading-lg mt-2">Upcoming events</h2>
            </div>
            <button
              type="button"
              onClick={() => document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink/70 transition hover:text-brand"
            >
              View all events <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {events.slice(0, 6).map((event) => {
              const disabled = event.seatsAvailable === 0 || isPast(event.dateTime);
              return (
                <div
                  key={event.id}
                  className="flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-paper p-3 transition hover:border-ink sm:flex-row sm:items-center sm:gap-5 sm:p-4"
                >
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-ink bg-sun text-center">
                      <span className="text-[9px] font-extrabold uppercase text-ink/60">
                        {formatMonth(event.dateTime)}
                      </span>
                      <span className="-mt-0.5 text-xl font-extrabold leading-none">
                        {formatDay(event.dateTime)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-brand">
                        {event.category} · {event.code}
                      </p>
                      <h3 className="line-clamp-1 text-base font-extrabold tracking-[-0.02em] sm:text-lg">
                        {event.name}
                      </h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-ink/55">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {event.venue}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" /> {formatTime(event.dateTime)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-dashed border-ink/15 pt-3 sm:ml-auto sm:border-0 sm:pt-0">
                    <p className="text-base font-extrabold">{formatPrice(event.ticketPrice)}</p>
                    <button
                      type="button"
                      onClick={() => handleBook(event)}
                      disabled={disabled}
                      className="rounded-full border-2 border-ink bg-mint px-4 py-2 text-[11px] font-extrabold transition hover:-translate-y-0.5 hover:bg-[#5fd7c0] disabled:pointer-events-none disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
                    >
                      {event.seatsAvailable === 0 ? 'Sold out' : isPast(event.dateTime) ? 'Ended' : 'Buy tickets'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page pt-16 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            Good to know
          </p>
          <h2 className="heading-lg mt-3">Everything you need to know about booking events</h2>
        </div>

        <div className="mx-auto mt-8 max-w-3xl space-y-3">
          {faqs.map((faq, index) => {
            const open = openFaq === index;
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border-2 bg-white transition ${
                  open ? 'border-ink' : 'border-ink/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={open}
                >
                  <span className="text-sm font-extrabold leading-6 sm:text-base">{faq.question}</span>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink transition ${
                      open ? 'bg-sun' : 'bg-white'
                    }`}
                  >
                    {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>
                {open && (
                  <p className="border-t border-dashed border-ink/15 px-5 py-4 text-sm font-medium leading-6 text-ink/60">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="container-page pt-16 sm:pt-20">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-mint px-6 py-10 shadow-[6px_7px_0_#1a1712] sm:px-10 sm:py-12">
          <div className="dot-grid-light absolute inset-0 opacity-30" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                <Sparkles className="h-3.5 w-3.5" /> Fresh drops, first
              </span>
              <h2 className="heading-lg mt-4 text-balance">
                Get your first ticket before it sells out.
              </h2>
              <p className="mt-3 max-w-md text-sm font-semibold leading-6 text-ink/65">
                Join the list for new events, early-bird seats and the occasional
                good excuse for a night out.
              </p>

              <form
                onSubmit={(event: FormEvent<HTMLFormElement>) => {
                  event.preventDefault();
                  const input = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
                  if (!input.value.trim()) return;
                  toast('You are on the list. Watch your inbox!', 'success');
                  input.value = '';
                }}
                className="mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
              >
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 rounded-full border-2 border-ink bg-white px-5 py-3 text-sm font-semibold outline-none placeholder:text-ink/35 focus:ring-4 focus:ring-ink/10"
                  aria-label="Email address"
                />
                <button type="submit" className="btn-primary shrink-0">
                  Subscribe <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            <div className="relative hidden justify-center lg:flex" aria-hidden="true">
              <TicketDoodle className="w-64 rotate-6" fill="#fdfbf5" accent="#f5c63c" />
              <StickerDoodle
                className="absolute -bottom-2 right-2 w-24 rotate-[-14deg]"
                label="FREE"
                sublabel="TIX"
                tone="#f5c63c"
              />
              <SparkDoodle className="absolute -left-2 top-0 w-10" />
            </div>
          </div>
        </div>
      </section>

      <BookingModal
        event={selected}
        onClose={() => setSelected(null)}
        onBooked={handleBooked}
      />
    </>
  );
};
