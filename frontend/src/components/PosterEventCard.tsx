import { ChevronRight } from 'lucide-react';
import type { Event } from '../types';
import { formatDay, formatMonth, formatPrice, formatTime, isPast } from '../utils/format';
import { CategoryArtwork } from './CategoryArtwork';

interface PosterEventCardProps {
  event: Event;
  onBook: (event: Event) => void;
  index?: number;
}

/**
 * BookMyShow-inspired event card: a portrait poster with the title,
 * category/venue and price underneath.
 */
export const PosterEventCard = ({ event, onBook, index = 0 }: PosterEventCardProps) => {
  const soldOut = event.seatsAvailable === 0;
  const past = isPast(event.dateTime);
  const disabled = soldOut || past;

  return (
    <article
      className="group animate-rise flex h-full flex-col"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <button
        type="button"
        onClick={() => onBook(event)}
        disabled={disabled}
        className="relative block aspect-[2/3] w-full overflow-hidden rounded-xl border-2 border-ink/10 bg-cream text-left transition duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_18px_35px_-22px_rgba(26,23,18,0.5)] disabled:pointer-events-none"
        aria-label={`Book ${event.name}`}
      >
        <CategoryArtwork
          category={event.category}
          code={event.code}
          className="h-full w-full"
        />

        <span className="absolute left-2.5 top-2.5 grid place-items-center rounded-lg bg-white/95 px-2.5 py-1 shadow-[2px_3px_0_rgba(26,23,18,0.18)]">
          <span className="text-[8px] font-extrabold uppercase tracking-[0.08em] text-ink/55">
            {formatMonth(event.dateTime)}
          </span>
          <span className="text-base font-extrabold leading-none text-ink">
            {formatDay(event.dateTime)}
          </span>
        </span>

        {(soldOut || past) && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-center text-[10px] font-extrabold uppercase tracking-[0.14em] text-white">
            {soldOut ? 'Sold out' : 'Ended'}
          </span>
        )}
      </button>

      <div className="mt-2.5 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug tracking-[-0.01em] text-ink">
          {event.name}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs font-semibold text-ink/55">
          {event.category} · {event.city}
        </p>
        <p className="mt-0.5 text-[11px] font-semibold text-ink/40">
          {formatMonth(event.dateTime)} {formatDay(event.dateTime)} · {formatTime(event.dateTime)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <span className="text-xs font-extrabold text-ink">
            {formatPrice(event.ticketPrice)}
          </span>
          <button
            type="button"
            onClick={() => onBook(event)}
            disabled={disabled}
            className="inline-flex items-center gap-0.5 text-xs font-extrabold text-brand transition hover:text-brand-dark disabled:pointer-events-none disabled:text-ink/30"
          >
            {soldOut ? 'Sold out' : past ? 'Ended' : 'Book tickets'}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
