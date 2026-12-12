import { useState } from 'react';
import { CalendarDays, Heart, MapPin, Ticket } from 'lucide-react';
import type { Event } from '../types';
import {
  formatDay,
  formatMonth,
  formatPrice,
  formatTime,
  isPast,
  seatsLabel,
} from '../utils/format';
import { CategoryArtwork } from './CategoryArtwork';

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
  index?: number;
}

export const EventCard = ({ event, onBook, index = 0 }: EventCardProps) => {
  const [liked, setLiked] = useState(false);
  const soldOut = event.seatsAvailable === 0;
  const past = isPast(event.dateTime);
  const disabled = soldOut || past;

  return (
    <article
      className="group animate-rise flex flex-col overflow-hidden rounded-[1.75rem] border-2 border-ink/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_22px_45px_-28px_rgba(26,23,18,0.45)]"
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
    >
      <div className="relative">
        <CategoryArtwork
          category={event.category}
          code={event.code}
          className="h-[190px] w-full"
        />

        <div className="absolute left-4 top-4 grid h-16 w-14 place-items-center rounded-xl border-[3px] border-ink bg-sun text-center shadow-[3px_4px_0_#1a1712]">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.08em] text-ink/70">
            {formatMonth(event.dateTime)}
          </span>
          <span className="-mt-0.5 text-2xl font-extrabold leading-none text-ink">
            {formatDay(event.dateTime)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setLiked((current) => !current)}
          className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white transition hover:scale-105 ${
            liked ? 'text-brand' : 'text-ink'
          }`}
          aria-label={liked ? 'Remove from favourites' : 'Save to favourites'}
          aria-pressed={liked}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-brand' : ''}`} strokeWidth={2.4} />
        </button>

        {(soldOut || past) && (
          <span className="absolute bottom-4 left-4 rounded-full border-2 border-ink bg-brand px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white">
            {soldOut ? 'Sold out' : 'Ended'}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 pb-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand">
          {event.category}
        </p>

        <h3 className="mt-2 line-clamp-2 text-[1.45rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-ink transition group-hover:text-brand-dark">
          {event.name}
        </h3>

        <div className="mt-4 space-y-2 text-[13px] font-semibold text-ink-muted">
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-ink/45" />
            <span>
              {formatMonth(event.dateTime)} {formatDay(event.dateTime)} · {formatTime(event.dateTime)}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-ink/45" />
            <span className="truncate">
              {event.venue} · {event.city}
            </span>
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
              From
            </p>
            <p className="text-xl font-extrabold tracking-[-0.03em] text-ink">
              {formatPrice(event.ticketPrice)}
            </p>
            <p
              className={`mt-0.5 flex items-center gap-1 text-[10px] font-bold ${
                soldOut || event.seatsAvailable <= 10 ? 'text-brand' : 'text-sage'
              }`}
            >
              <Ticket className="h-3 w-3" />
              {seatsLabel(event.seatsAvailable)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onBook(event)}
            disabled={disabled}
            className="rounded-full border-2 border-ink bg-mint px-4 py-2.5 text-xs font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-[#5fd7c0] disabled:pointer-events-none disabled:border-ink/10 disabled:bg-ink/10 disabled:text-ink/40"
          >
            {past ? 'Ended' : soldOut ? 'Sold out' : 'Book tickets'}
          </button>
        </div>
      </div>
    </article>
  );
};
