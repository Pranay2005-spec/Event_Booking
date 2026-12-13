import { useEffect, useState } from 'react';
import { MapPin, SlidersHorizontal, Ticket } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { BookingFlow } from '../components/BookingFlow';
import { CategoryRail } from '../components/CategoryRail';
import {
  CrowdSilhouette,
  MegaphoneDoodle,
  SparkDoodle,
  TicketDoodle,
} from '../components/Doodles';
import { EventCarousel } from '../components/EventCarousel';
import { LocationPicker } from '../components/LocationPicker';
import {
  emptyFilters,
  SearchFilters,
  type FilterFormState,
} from '../components/SearchFilters';
import { Spinner } from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import type { Booking, Event, EventFilters } from '../types';
import { toIsoDate } from '../utils/format';
import {
  ALL_CITIES,
  ALL_INDIA,
  ALL_INDIA_LOCATION,
  locationLabel,
  persistLocation,
  readSavedLocation,
  stateForCity,
  type EventLocation,
} from '../utils/india';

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
  const [location, setLocation] = useState<EventLocation>(() => readSavedLocation());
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

  useEffect(() => {
    persistLocation(location);
  }, [location]);

  const locatedEvents = events.filter((event) => {
    if (location.state !== ALL_INDIA && stateForCity(event.city)?.name !== location.state) {
      return false;
    }
    if (
      location.city !== ALL_CITIES &&
      event.city.toLowerCase() !== location.city.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const locationActive = location.state !== ALL_INDIA;

  const categoryRail = (
    <CategoryRail value={filters.category} onChange={handleCategory} />
  );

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
              locationSlot={
                <LocationPicker
                  location={location}
                  onChange={setLocation}
                  events={events}
                />
              }
            />
          </div>
        </div>

        <CrowdSilhouette className="mt-8 h-20 w-full text-[#dba716] sm:h-24" />
      </section>

      {/* RESULTS */}
      {error ? (
        <section id="all-events" className="container-page scroll-mt-24 pt-10 sm:pt-14">
          <div className="mb-5">{categoryRail}</div>
          <div className="rounded-[1.75rem] border-2 border-brand/30 bg-brand-soft p-8 text-center">
            <p className="heading-md text-brand-dark">The ticket desk is quiet.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadEvents(filters)} className="btn-secondary mt-5">
              <Spinner className="h-4 w-4" /> Try again
            </button>
          </div>
        </section>
      ) : !loading && locatedEvents.length === 0 ? (
        <section id="all-events" className="container-page scroll-mt-24 pt-10 sm:pt-14">
          <div className="mb-5">{categoryRail}</div>
          <div className="rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-sun">
              {locationActive ? (
                <MapPin className="h-7 w-7" />
              ) : (
                <Ticket className="h-7 w-7" />
              )}
            </div>
            <h3 className="heading-md mt-5">
              {locationActive ? `No matches in ${locationLabel(location)}.` : 'No matches just yet.'}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
              {locationActive
                ? 'Try a broader search, another city, or switch back to All of India.'
                : 'Try a broader search or pick another category. There is always something worth stepping out for.'}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              {locationActive && (
                <button
                  type="button"
                  onClick={() => setLocation(ALL_INDIA_LOCATION)}
                  className="btn-secondary justify-center"
                >
                  <MapPin className="h-4 w-4" /> Search all of India
                </button>
              )}
              <button type="button" onClick={handleReset} className="btn-primary justify-center">
                Show all events
              </button>
            </div>
          </div>
        </section>
      ) : (
        <EventCarousel
          id="all-events"
          events={locatedEvents}
          loading={loading}
          autoPlay={!searched}
          showSeeAll={false}
          categories={categoryRail}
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
              : `${locationLabel(location)} · pick a poster to book — or slide through ${locatedEvents.length} event${locatedEvents.length === 1 ? '' : 's'}.`
          }
          onBook={handleBook}
          actions={
            <>
              {!loading && (
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 py-1.5 text-[11px] font-extrabold">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-ink/50" />
                  {locatedEvents.length} event{locatedEvents.length === 1 ? '' : 's'}
                </span>
              )}

              {(searched || locationActive) && (
                <button
                  type="button"
                  onClick={() => {
                    handleReset();
                    if (locationActive) setLocation(ALL_INDIA_LOCATION);
                  }}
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
