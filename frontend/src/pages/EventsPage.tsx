import { useEffect, useState } from 'react';
import { LayoutGrid, SlidersHorizontal, Ticket } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { BookingModal } from '../components/BookingModal';
import { EventCard } from '../components/EventCard';
import {
  emptyFilters,
  SearchFilters,
  type FilterFormState,
} from '../components/SearchFilters';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Booking, Event, EventFilters } from '../types';
import { categoryNav } from '../utils/categories';
import { toIsoDate } from '../utils/format';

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

export const EventsPage = () => {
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

  const loadEvents = async (nextFilters: FilterFormState) => {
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
    void loadEvents(emptyFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  };

  const handleSearch = () => {
    void loadEvents(filters);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    void loadEvents(emptyFilters);
  };

  return (
    <>
      {/* PAGE HEADER + SEARCH */}
      <section className="border-b-2 border-ink/10 bg-cream/50">
        <div className="container-page pt-28 pb-8 sm:pt-32">
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            The full line-up
          </p>
          <h1 className="heading-lg mt-2">All events</h1>
          <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-ink/55">
            Search by name, venue, date or price — or jump straight into a category
            below.
          </p>

          <div className="mt-7 max-w-3xl">
            <SearchFilters
              value={filters}
              onChange={setFilters}
              onSubmit={handleSearch}
              onReset={handleReset}
              loading={loading}
            />
          </div>
        </div>
      </section>

      {/* CATEGORY CIRCLES */}
      <section className="container-page pt-10 sm:pt-12">
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-6 sm:gap-x-7">
          <button
            type="button"
            onClick={() => handleCategory('')}
            className="group flex w-20 flex-col items-center gap-2 sm:w-24"
          >
            <span
              className={`grid h-16 w-16 place-items-center rounded-full border-2 transition group-hover:-translate-y-1 sm:h-20 sm:w-20 ${
                filters.category === ''
                  ? 'border-ink bg-sun shadow-[4px_5px_0_#1a1712]'
                  : 'border-ink/15 bg-white group-hover:border-ink'
              }`}
            >
              <LayoutGrid className="h-7 w-7 text-ink" strokeWidth={1.7} />
            </span>
            <span className="text-center text-xs font-extrabold text-ink">All events</span>
          </button>

          {categoryNav.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => handleCategory(category.value)}
              className="group flex w-20 flex-col items-center gap-2 sm:w-24"
            >
              <span
                className={`grid h-16 w-16 place-items-center rounded-full border-2 transition group-hover:-translate-y-1 sm:h-20 sm:w-20 ${
                  filters.category === category.value
                    ? 'border-ink bg-sun shadow-[4px_5px_0_#1a1712]'
                    : 'border-ink/15 bg-white group-hover:border-ink'
                }`}
              >
                <category.icon
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  strokeWidth={1.6}
                  style={{ color: category.color }}
                />
              </span>
              <span className="text-center text-[11px] font-extrabold leading-tight text-ink">
                {category.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* RESULTS */}
      <section id="all-events" className="container-page scroll-mt-24 pt-12 sm:pt-14">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink/10 pb-4">
          <div>
            <p className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              {searched ? 'Filtered' : 'Everything on sale'}
            </p>
            <h2 className="heading-md mt-2">
              {searched
                ? filters.category
                  ? `${filters.category} events`
                  : 'Search results'
                : 'Browse everything'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {loading ? (
              <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-ink/45">
                <Spinner className="h-4 w-4" /> Loading
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-[11px] font-extrabold">
                <SlidersHorizontal className="h-3.5 w-3.5 text-ink/50" />
                {events.length} event{events.length === 1 ? '' : 's'}
              </span>
            )}

            {searched && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border-2 border-ink/15 bg-white px-3 py-1.5 text-[11px] font-extrabold transition hover:border-ink"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {error ? (
          <div className="mt-8 rounded-[1.75rem] border-2 border-brand/30 bg-brand-soft p-8 text-center">
            <p className="heading-md text-brand-dark">The ticket desk is quiet.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadEvents(filters)} className="btn-secondary mt-5">
              <Spinner className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : !loading && events.length === 0 ? (
          <div className="mt-8 rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-sun">
              <Ticket className="h-7 w-7" />
            </div>
            <h3 className="heading-md mt-5">No matches just yet.</h3>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
              Try a broader search or pick another category. There is always
              something worth stepping out for.
            </p>
            <button type="button" onClick={handleReset} className="btn-primary mt-6">
              Show all events
            </button>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {loading
              ? Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="card overflow-hidden">
                    <div className="skeleton h-[230px] rounded-none" />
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
                ))
              : events.map((event, index) => (
                  <EventCard key={event.id} event={event} index={index} onBook={handleBook} />
                ))}
          </div>
        )}
      </section>

      <BookingModal
        event={selected}
        onClose={() => setSelected(null)}
        onBooked={handleBooked}
      />
    </>
  );
};
