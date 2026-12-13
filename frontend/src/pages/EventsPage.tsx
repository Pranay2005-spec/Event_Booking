import { useEffect, useState } from 'react';
import { LayoutGrid, SlidersHorizontal, Ticket } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { BookingFlow } from '../components/BookingFlow';
import {
  CrowdSilhouette,
  MegaphoneDoodle,
  SparkDoodle,
  TicketDoodle,
} from '../components/Doodles';
import { EventCarousel } from '../components/EventCarousel';
import {
  emptyFilters,
  SearchFilters,
  type FilterFormState,
} from '../components/SearchFilters';
import { Spinner } from '../components/Spinner';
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
  const { toast } = useToast();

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
      {/* HERO + SEARCH */}
      <section className="hero-sun relative overflow-hidden pb-10 text-ink">
        <div className="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
          <TicketDoodle className="absolute left-[5%] top-[34%] w-40 -rotate-12 animate-float" />
          <MegaphoneDoodle className="absolute right-[4%] top-[28%] w-44 rotate-2" />
          <SparkDoodle className="absolute left-[26%] top-[16%] w-11" />
          <SparkDoodle className="absolute right-[24%] bottom-[28%] w-8" />
          <span className="absolute left-[20%] top-[62%] h-2.5 w-2.5 rounded-full bg-brand" />
          <span className="absolute right-[19%] top-[14%] h-2 w-2 rounded-full bg-grape" />
        </div>

        <div className="container-page relative z-10 pt-28 sm:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white/70 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink">
              <Ticket className="h-3.5 w-3.5 text-brand" />
              The full line-up
            </span>

            <h1 className="heading-xl mt-6 text-balance">All events</h1>

            <p className="mx-auto mt-4 max-w-xl text-sm font-semibold leading-6 text-ink/65 sm:text-base">
              Search by name, venue, date or price — or jump straight into a
              category below.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-4xl">
            <SearchFilters
              value={filters}
              onChange={setFilters}
              onSubmit={handleSearch}
              onReset={handleReset}
              loading={loading}
            />
          </div>
        </div>

        <CrowdSilhouette className="mt-8 h-20 w-full text-[#dba716] sm:h-24" />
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
      {error ? (
        <section id="all-events" className="container-page scroll-mt-24 pt-12 sm:pt-14">
          <div className="rounded-[1.75rem] border-2 border-brand/30 bg-brand-soft p-8 text-center">
            <p className="heading-md text-brand-dark">The ticket desk is quiet.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadEvents(filters)} className="btn-secondary mt-5">
              <Spinner className="h-4 w-4" /> Try again
            </button>
          </div>
        </section>
      ) : !loading && events.length === 0 ? (
        <section id="all-events" className="container-page scroll-mt-24 pt-12 sm:pt-14">
          <div className="rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-16 text-center">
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
        </section>
      ) : (
        <EventCarousel
          id="all-events"
          events={events}
          loading={loading}
          autoPlay={!searched}
          showSeeAll={false}
          eyebrow={searched ? 'Filtered' : 'Everything on sale'}
          title={
            searched
              ? filters.category
                ? `${filters.category} events`
                : 'Search results'
              : 'Browse everything'
          }
          meta={
            loading
              ? 'Finding the best seats in the house…'
              : `Pick a poster to book — or slide through ${events.length} event${events.length === 1 ? '' : 's'}.`
          }
          onBook={handleBook}
          actions={
            <>
              {!loading && (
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
            </>
          }
        />
      )}

      <BookingFlow
        event={selected}
        onClose={() => setSelected(null)}
        onBooked={handleBooked}
      />
    </>
  );
};
