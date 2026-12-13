import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  LocateFixed,
  MapPin,
  Navigation,
  Sparkles,
} from 'lucide-react';
import type { Event } from '../types';
import {
  ALL_CITIES,
  ALL_INDIA,
  ALL_INDIA_LOCATION,
  citiesForState,
  cityKey,
  INDIA_STATES,
  locationLabel,
  nearestCity,
  type EventLocation,
} from '../utils/india';
import { useToast } from '../context/ToastContext';
import { Spinner } from './Spinner';
import { Modal } from './Modal';

interface LocationPickerProps {
  location: EventLocation;
  onChange: (location: EventLocation) => void;
  events?: Event[];
  className?: string;
}

const sortedStates = [...INDIA_STATES].sort((first, second) =>
  first.name.localeCompare(second.name),
);

export const LocationPicker = ({
  location,
  onChange,
  events = [],
  className = '',
}: LocationPickerProps) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<EventLocation>(location);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const stateCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of events) {
      const found = cityKey(event.city);
      const state = INDIA_STATES.find((item) =>
        item.cities.some((city) => cityKey(city.name) === found),
      );
      if (state) counts.set(state.name, (counts.get(state.name) ?? 0) + 1);
    }
    return counts;
  }, [events]);

  const cityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of events) {
      const key = cityKey(event.city);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [events]);

  const cityOptions = useMemo(
    () => (draft.state === ALL_INDIA ? [] : citiesForState(draft.state)),
    [draft.state],
  );

  const openPicker = () => {
    setDraft(location);
    setLocationError('');
    setOpen(true);
  };

  const chooseState = (state: string) => {
    setDraft({ state, city: ALL_CITIES });
    setLocationError('');
  };

  const apply = (next: EventLocation) => {
    setDraft(next);
    onChange(next);
    setOpen(false);
  };

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationError('Your browser does not support location services.');
      return;
    }

    setLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nearest = nearestCity(
          position.coords.latitude,
          position.coords.longitude,
        );
        setLocating(false);

        if (!nearest) {
          setLocationError('We could not match your location to an Indian city.');
          return;
        }

        const next: EventLocation = {
          state: nearest.state.name,
          city: nearest.city.name,
        };
        onChange(next);
        setDraft(next);
        setOpen(false);
        toast(
          `Showing events near ${nearest.city.name}, ${nearest.state.name}.`,
          'success',
        );
      },
      (error) => {
        setLocating(false);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was blocked. Pick a state or city instead.'
            : 'We could not read your location. Pick a state or city instead.',
        );
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  };

  const eventCount = events.length;

  return (
    <>
      <button
        type="button"
        onClick={openPicker}
        className={`group flex min-w-0 shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-left transition hover:bg-sun/10 ${className}`}
        aria-label="Change location"
        title="Choose a state or city"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink/10 bg-cream text-brand transition group-hover:border-ink/30">
          <MapPin className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-extrabold leading-tight text-ink">
            {locationLabel(location)}
          </span>
          <span className="block truncate text-[9px] font-extrabold uppercase leading-tight tracking-[0.12em] text-ink/45">
            {location.state === ALL_INDIA ? 'All of India' : location.state}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-ink/40 transition group-hover:text-ink" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Where are you heading?"
        description="Pick a state, then a city — or let us find what is close to you."
        maxWidth="max-w-3xl"
      >
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-mint px-4 py-3.5 text-left transition hover:-translate-y-0.5 hover:bg-[#5fd7c0] disabled:pointer-events-none disabled:opacity-60"
        >
          <span className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-white">
              {locating ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <LocateFixed className="h-4 w-4" />
              )}
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">
                {locating ? 'Finding your city…' : 'Use my current location'}
              </span>
              <span className="block text-[11px] font-semibold text-ink/60">
                We match you to the nearest city we cover.
              </span>
            </span>
          </span>
          <Navigation className="h-4 w-4 shrink-0 text-ink/50" />
        </button>

        {locationError && (
          <p className="mt-2 rounded-xl border-2 border-brand/25 bg-brand-soft px-3.5 py-2.5 text-xs font-semibold text-brand-dark">
            {locationError}
          </p>
        )}

        <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <p className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
              State or union territory
              <span className="rounded-full bg-cream px-2 py-0.5 text-[9px] tracking-normal text-ink/55">
                {sortedStates.length}
              </span>
            </p>

            <div className="mt-2 max-h-[19rem] overflow-y-auto rounded-2xl border-2 border-ink/10 bg-white p-1.5">
              <button
                type="button"
                onClick={() => chooseState(ALL_INDIA)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  draft.state === ALL_INDIA
                    ? 'bg-ink font-extrabold text-white'
                    : 'font-bold text-ink hover:bg-cream'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5" />
                  All of India
                </span>
                <span className="text-[10px] font-extrabold opacity-70">
                  {eventCount}
                </span>
              </button>

              {sortedStates.map((state) => {
                const selected = draft.state === state.name;
                const count = stateCounts.get(state.name) ?? 0;
                return (
                  <button
                    key={state.code}
                    type="button"
                    onClick={() => chooseState(state.name)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                      selected
                        ? 'bg-ink font-extrabold text-white'
                        : 'font-bold text-ink hover:bg-cream'
                    }`}
                  >
                    <span className="min-w-0 truncate">{state.name}</span>
                    {count > 0 ? (
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                          selected ? 'bg-white/20 text-white' : 'bg-sun text-ink'
                        }`}
                      >
                        {count}
                      </span>
                    ) : (
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          selected ? 'bg-white/40' : 'bg-ink/15'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
              {draft.state === ALL_INDIA ? 'How it works' : `Cities in ${draft.state}`}
            </p>

            {draft.state === ALL_INDIA ? (
              <div className="mt-2 flex h-[19rem] flex-col justify-between rounded-2xl border-2 border-dashed border-ink/15 bg-cream/50 p-5">
                <div>
                  <p className="text-sm font-extrabold leading-6 text-ink">
                    All of India is selected.
                  </p>
                  <p className="mt-2 text-xs font-semibold leading-5 text-ink/55">
                    Every event we list is included, and the nearby map will show
                    the whole country.
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-bold text-ink/60">
                    {[
                      `${sortedStates.length} states and union territories`,
                      'Pick a state to narrow the map and rails',
                      'Use my location to jump straight to your city',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => apply(ALL_INDIA_LOCATION)}
                  className="btn-secondary mt-5 w-full justify-center"
                >
                  Keep browsing all of India
                </button>
              </div>
            ) : (
              <div className="mt-2 flex h-[19rem] flex-col rounded-2xl border-2 border-ink/10 bg-white p-3">
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, city: ALL_CITIES })}
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                        draft.city === ALL_CITIES
                          ? 'border-ink bg-ink text-white'
                          : 'border-ink/15 bg-white text-ink hover:border-ink'
                      }`}
                    >
                      All cities
                    </button>

                    {cityOptions.map((city) => {
                      const selected = draft.city === city.name;
                      const count = cityCounts.get(cityKey(city.name)) ?? 0;
                      return (
                        <button
                          key={city.name}
                          type="button"
                          onClick={() => setDraft({ ...draft, city: city.name })}
                          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                            selected
                              ? 'border-ink bg-sun text-ink shadow-[2px_3px_0_#1a1712]'
                              : 'border-ink/15 bg-white text-ink/75 hover:border-ink hover:text-ink'
                          }`}
                        >
                          {city.name}
                          {count > 0 && (
                            <span className="rounded-full bg-ink px-1.5 py-0.5 text-[9px] text-white">
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 border-t-2 border-dashed border-ink/10 pt-3">
                  <p className="text-[11px] font-semibold leading-5 text-ink/50">
                    {draft.city === ALL_CITIES
                      ? `Showing events across ${draft.state}.`
                      : `Showing events in ${draft.city}, ${draft.state}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => apply(draft)}
                    className="btn-primary mt-3 w-full justify-center"
                  >
                    <MapPin className="h-4 w-4" />
                    Show events here
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};
