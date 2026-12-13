import { lazy, Suspense, useEffect, useState } from 'react';
import { MapPin, Sparkles, Ticket } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import { eventsApi } from '../api/services';
import { BookingFlow } from '../components/BookingFlow';
import {
  CalendarDoodle,
  CrowdSilhouette,
  MegaphoneDoodle,
  SparkDoodle,
  Squiggle,
  StickerDoodle,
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

const NearbyMap = lazy(() =>
  import('../components/NearbyMap').then((module) => ({ default: module.NearbyMap })),
);

export const HomePage = () => {
  const { toast } = useToast();

  const [events, setEvents] = useState<Event[]>([]);
  const [allEvents, setAllEvents] = useState<Event[]>([]);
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
      if (!hasFilters) setAllEvents(data);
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

  const stateEvents =
    location.state === ALL_INDIA
      ? events
      : events.filter((event) => stateForCity(event.city)?.name === location.state);

  const cityEvents =
    location.city === ALL_CITIES
      ? stateEvents
      : stateEvents.filter(
          (event) => event.city?.toLowerCase() === location.city.toLowerCase(),
        );

  const trendingEvents = [...cityEvents]
    .sort((a, b) => a.seatsAvailable - b.seatsAvailable)
    .slice(0, 8);
  const nearYouEvents = cityEvents.slice(0, 8);

  const cityLabel =
    location.city !== ALL_CITIES
      ? `in ${location.city}`
      : location.state !== ALL_INDIA
        ? `across ${location.state}`
        : 'across India';

  return (
    <>
      {/* HERO + SEARCH */}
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

        <div className="container-page relative z-10 pt-28 sm:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white/70 px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              India&apos;s happiest ticket desk
            </span>

            <h1 className="heading-xl mt-6 text-balance">
              Find your next <span className="relative inline-block">
                great night
                <Squiggle className="absolute -bottom-2 left-0 h-3.5 w-full text-brand" />
              </span>
              <br className="hidden sm:block" /> in one search.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-sm font-semibold leading-6 text-ink/65 sm:text-base">
              Search concerts, theatre, sports and more — then pick a seat from
              the top events below.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-4xl">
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
                  events={allEvents.length > 0 ? allEvents : events}
                />
              }
            />
          </div>

        </div>

        <CrowdSilhouette className="mt-8 h-20 w-full text-[#dba716] sm:h-24" />
      </section>

      {error ? (
        <section className="container-page pt-12">
          <div className="rounded-[1.75rem] border-2 border-brand/30 bg-brand-soft p-8 text-center">
            <p className="heading-md text-brand-dark">The ticket desk is quiet.</p>
            <p className="mt-2 text-sm font-semibold text-brand-dark/80">{error}</p>
            <button type="button" onClick={() => void loadEvents(filters)} className="btn-secondary mt-5">
              <Spinner className="h-4 w-4" /> Try again
            </button>
          </div>
        </section>
      ) : !loading && events.length === 0 ? (
        <section className="container-page pt-12">
          <div className="rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-sun">
              <Ticket className="h-7 w-7" />
            </div>
            <h3 className="heading-md mt-5">No matches just yet.</h3>
            <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
              Try a broader search or clear the filters. There is always something
              worth stepping out for.
            </p>
            <button type="button" onClick={handleReset} className="btn-primary mt-6">
              Show all events
            </button>
          </div>
        </section>
      ) : (
        <>
          <EventCarousel
            events={events}
            loading={loading}
            eyebrow={searched ? 'Search results' : 'Happening soon'}
            title={searched ? 'Events that match your vibe' : 'Top events'}
            meta={
              loading
                ? 'Finding the best seats in the house…'
                : `${events.length} experience${events.length === 1 ? '' : 's'} ready to book.`
            }
            onBook={handleBook}
          />

          {!searched && !loading && (
            <>
              {cityEvents.length > 0 ? (
                <EventCarousel
                  id="trending-events"
                  events={trendingEvents}
                  loading={false}
                  eyebrow="Filling fast"
                  title="Trending events"
                  meta={`The seats everyone is chasing ${cityLabel} right now.`}
                  autoPlay={false}
                  onBook={handleBook}
                />
              ) : (
                <section className="container-page pt-10 sm:pt-14">
                  <div className="rounded-[1.75rem] border-2 border-dashed border-ink/25 bg-white/70 px-6 py-12 text-center">
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-cream">
                      <MapPin className="h-6 w-6 text-brand" />
                    </div>
                    <h3 className="heading-md mt-4 text-2xl">
                      Nothing on sale {cityLabel} yet.
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">
                      Pick another state or city, or switch back to All of India to
                      see the full line-up.
                    </p>
                    <LocationPicker
                      location={location}
                      onChange={setLocation}
                      events={allEvents.length > 0 ? allEvents : events}
                      className="mx-auto mt-4 w-fit border-2 border-ink bg-white"
                    />
                  </div>
                </section>
              )}

              <section className="container-page pt-10 sm:pt-14">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <p className="eyebrow">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                      On the map
                    </p>
                    <h2 className="heading-lg mt-2">
                      Events around{' '}
                      <span className="text-brand">{locationLabel(location)}</span>
                    </h2>
                    <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-ink/55">
                      A live look at what is happening {cityLabel}. Tap any pin to
                      preview the show and book your seats.
                    </p>
                  </div>

                  <LocationPicker
                    location={location}
                    onChange={setLocation}
                    events={allEvents.length > 0 ? allEvents : events}
                    className="w-fit border-2 border-ink bg-white shadow-[3px_4px_0_#1a1712]"
                  />
                </div>

                <div className="mt-5">
                  <Suspense
                    fallback={
                      <div className="skeleton h-[330px] w-full rounded-[1.5rem] sm:h-[380px]" />
                    }
                  >
                    <NearbyMap
                      events={cityEvents}
                      location={location}
                      onBook={handleBook}
                    />
                  </Suspense>
                </div>
              </section>

              {cityEvents.length > 0 && (
                <EventCarousel
                  id="near-you"
                  events={nearYouEvents}
                  loading={false}
                  eyebrow="Close to home"
                  title="Events near you"
                  meta={
                    location.city !== ALL_CITIES
                      ? `Shows, gigs and good nights in ${location.city}.`
                      : location.state !== ALL_INDIA
                        ? `Shows, gigs and good nights across ${location.state}.`
                        : 'Fresh picks from every city we cover.'
                  }
                  autoPlay={false}
                  onBook={handleBook}
                />
              )}
            </>
          )}
        </>
      )}

      <BookingFlow
        event={selected}
        onClose={() => setSelected(null)}
        onBooked={handleBooked}
      />
    </>
  );
};
