import { useEffect, useMemo, useRef, useState } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CalendarDays, MapPin, MousePointerClick, Ticket } from 'lucide-react';
import type { Event } from '../types';
import {
  ALL_CITIES,
  ALL_INDIA,
  coordinatesForEvent,
  INDIA_CENTER,
  locatedCity,
  stateByName,
  type EventLocation,
} from '../utils/india';
import { formatDateTime, formatPrice, seatsLabel } from '../utils/format';
import { EventPoster } from './EventPoster';

interface NearbyMapProps {
  events: Event[];
  location: EventLocation;
  onBook: (event: Event) => void;
}

interface MappedEvent {
  event: Event;
  lat: number;
  lng: number;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const centreFor = (location: EventLocation): { centre: [number, number]; zoom: number } => {
  if (location.city !== ALL_CITIES) {
    const found = locatedCity(location.city);
    if (found) return { centre: [found.city.lat, found.city.lng], zoom: 11 };
  }

  if (location.state !== ALL_INDIA) {
    const state = stateByName(location.state);
    if (state) return { centre: [state.lat, state.lng], zoom: 6 };
  }

  return { centre: INDIA_CENTER, zoom: 4 };
};

export const NearbyMap = ({ events, location, onBook }: NearbyMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const mapped = useMemo<MappedEvent[]>(() => {
    const groups = new Map<string, number>();

    return events.flatMap((event) => {
      const coordinates = coordinatesForEvent(event.city);
      if (!coordinates) return [];

      const key = `${coordinates.lat.toFixed(3)}:${coordinates.lng.toFixed(3)}`;
      const seen = groups.get(key) ?? 0;
      groups.set(key, seen + 1);

      // Fan out events that share a city so every pin stays clickable.
      const angle = (seen * 137.5 * Math.PI) / 180;
      const radius = seen === 0 ? 0 : 0.02 + Math.floor(seen / 6) * 0.01;

      return [
        {
          event,
          lat: coordinates.lat + Math.sin(angle) * radius,
          lng: coordinates.lng + Math.cos(angle) * radius,
        },
      ];
    });
  }, [events]);

  const selected = mapped.find((item) => item.event.id === selectedId)?.event ?? null;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: INDIA_CENTER,
      zoom: 4,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const { centre, zoom } = centreFor(location);
    map.flyTo(centre, zoom, { duration: 0.9 });
  }, [location]);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    layer.clearLayers();

    for (const item of mapped) {
      const active = item.event.id === selectedId;
      const marker = L.marker([item.lat, item.lng], {
        icon: L.divIcon({
          className: 'eh-map-marker',
          html: `<span class="eh-pin${active ? ' eh-pin-active' : ''}"><span></span></span>`,
          iconSize: [30, 38],
          iconAnchor: [15, 36],
        }),
        riseOnHover: true,
        title: item.event.name,
      });

      marker.bindTooltip(
        `<strong>${escapeHtml(item.event.name)}</strong><br/>${escapeHtml(item.event.city)}`,
        { direction: 'top', offset: [0, -28], opacity: 1 },
      );

      marker.on('click', () => setSelectedId(item.event.id));
      marker.addTo(layer);
    }

    if (selectedId && !mapped.some((item) => item.event.id === selectedId)) {
      setSelectedId(null);
    }
  }, [mapped, selectedId]);

  const mappedCities = new Set(mapped.map((item) => item.event.city)).size;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
      <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-cream shadow-[5px_6px_0_#1a1712]">
        <div
          ref={containerRef}
          className="eh-map h-[330px] w-full sm:h-[380px]"
          role="application"
          aria-label="Map of upcoming events near your chosen location"
        />

        <div className="pointer-events-none absolute left-3 top-3 z-[700] flex flex-wrap gap-1.5">
          <span className="rounded-full border-2 border-ink bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-ink shadow-[2px_3px_0_rgba(26,23,18,0.18)]">
            {mapped.length} event{mapped.length === 1 ? '' : 's'} mapped
          </span>
          <span className="rounded-full border-2 border-ink/15 bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-ink/60">
            {mappedCities} cit{mappedCities === 1 ? 'y' : 'ies'}
          </span>
        </div>

        <p className="pointer-events-none absolute bottom-2 right-2 z-[700] rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-ink/50">
          Scroll to zoom with the map controls
        </p>
      </div>

      <aside className="flex flex-col rounded-[1.5rem] border-2 border-ink/10 bg-white p-4">
        {selected ? (
          <div className="animate-rise flex h-full flex-col">
            <div className="flex gap-3">
              <div className="h-24 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10">
                <EventPoster event={selected} className="h-full w-full" compact />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand">
                  {selected.category}
                </p>
                <h3 className="mt-0.5 line-clamp-3 text-base font-extrabold leading-tight text-ink">
                  {selected.name}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-ink/50">
                  <MapPin className="h-3 w-3" />
                  {selected.venue}, {selected.city}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 border-t-2 border-dashed border-ink/10 pt-3 text-[11px] font-bold text-ink/55">
              <p className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-ink/35" />
                {formatDateTime(selected.dateTime)}
              </p>
              <p className="flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-ink/35" />
                {formatPrice(selected.ticketPrice)} · {seatsLabel(selected.seatsAvailable)}
              </p>
            </div>

            <div className="mt-auto pt-4">
              <button
                type="button"
                onClick={() => onBook(selected)}
                disabled={selected.seatsAvailable === 0}
                className="btn-primary w-full justify-center disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
              >
                <Ticket className="h-4 w-4" />
                {selected.seatsAvailable === 0 ? 'Sold out' : 'Book tickets'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                Live map
              </p>
              <h3 className="heading-md mt-2 text-2xl">
                Tap a pin to
                <br />
                see the show.
              </h3>
              <p className="mt-3 text-xs font-semibold leading-5 text-ink/55">
                Every pin is an event you can book. Pick one to see the poster,
                date and price — then grab a seat without leaving the map.
              </p>
            </div>

            {mapped.length === 0 ? (
              <p className="mt-4 rounded-xl border-2 border-dashed border-ink/15 bg-cream/60 px-3 py-3 text-xs font-bold text-ink/55">
                No events have been listed in this area yet. Try another state or
                the whole of India.
              </p>
            ) : (
              <p className="mt-4 flex items-center gap-2 rounded-xl border-2 border-ink/10 bg-cream/50 px-3 py-2.5 text-[11px] font-bold text-ink/60">
                <MousePointerClick className="h-4 w-4 shrink-0 text-brand" />
                {mapped.length} pin{mapped.length === 1 ? '' : 's'} ready to explore.
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
