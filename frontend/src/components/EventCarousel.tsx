import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Event } from '../types';
import { PosterEventCard } from './PosterEventCard';

interface EventCarouselProps {
  id?: string;
  events: Event[];
  loading: boolean;
  eyebrow: string;
  title: string;
  meta: string;
  autoPlay?: boolean;
  showSeeAll?: boolean;
  actions?: ReactNode;
  categories?: ReactNode;
  onBook: (event: Event) => void;
}

const slideWidth =
  'w-[calc(50%_-_0.625rem)] shrink-0 snap-start sm:w-[calc(33.333%_-_0.833rem)] md:w-[calc(25%_-_0.9375rem)] lg:w-[calc(20%_-_1rem)]';

const AUTOPLAY_MS = 5000;

export const EventCarousel = ({
  id = 'top-events',
  events,
  loading,
  eyebrow,
  title,
  meta,
  autoPlay = true,
  showSeeAll = true,
  actions,
  categories,
  onBook,
}: EventCarouselProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncArrows();

    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(syncArrows);
    observer.observe(track);
    return () => observer.disconnect();
  }, [syncArrows, events.length, loading]);

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    syncArrows();
  }, [title, syncArrows]);

  // Advance one card at a time, looping back to the start after the last card.
  useEffect(() => {
    if (!autoPlay || loading || events.length < 2) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track || pausedRef.current) return;

      const first = track.firstElementChild as HTMLElement | null;
      if (!first) return;
      const gap = parseFloat(window.getComputedStyle(track).columnGap || '0') || 0;
      const step = first.getBoundingClientRect().width + gap;

      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [autoPlay, loading, events.length, title]);

  const step = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const first = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(window.getComputedStyle(track).columnGap || '0') || 0;
    const cardStep = first ? first.getBoundingClientRect().width + gap : track.clientWidth;

    track.scrollBy({ left: direction * cardStep, behavior: 'smooth' });
  };

  return (
    <section id={id} className="container-page scroll-mt-24 pt-10 sm:pt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            {eyebrow}
          </p>
          <h2 className="heading-lg mt-2">{title}</h2>
          <p className="mt-2 max-w-md text-sm font-semibold leading-6 text-ink/55">{meta}</p>
        </div>

        <div className="mb-1 flex shrink-0 flex-wrap items-center justify-end gap-3">
          {actions}
          {showSeeAll && (
            <Link
              to="/events"
              className="inline-flex shrink-0 items-center gap-0.5 text-xs font-extrabold text-brand transition hover:text-brand-dark"
            >
              See all <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {categories && <div className="mt-4">{categories}</div>}

      <div
        className="relative mt-5"
        onPointerEnter={() => {
          pausedRef.current = true;
        }}
        onPointerLeave={() => {
          pausedRef.current = false;
        }}
        onFocusCapture={() => {
          pausedRef.current = true;
        }}
        onBlurCapture={() => {
          pausedRef.current = false;
        }}
      >
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={!canPrev}
          aria-label="Previous events"
          className="absolute -left-4 top-[34%] z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-[2px_3px_0_rgba(26,23,18,0.55)] transition hover:bg-sun disabled:pointer-events-none disabled:border-ink/10 disabled:text-ink/25 disabled:shadow-none md:grid"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={!canNext}
          aria-label="Next events"
          className="absolute -right-4 top-[34%] z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-[2px_3px_0_rgba(26,23,18,0.55)] transition hover:bg-sun disabled:pointer-events-none disabled:border-ink/10 disabled:text-ink/25 disabled:shadow-none md:grid"
        >
          <ArrowRight className="h-4 w-4" />
        </button>

        <div
          ref={trackRef}
          onScroll={syncArrows}
          onTouchStart={() => {
            pausedRef.current = true;
          }}
          onTouchEnd={() => {
            window.setTimeout(() => {
              pausedRef.current = false;
            }, 4000);
          }}
          role="region"
          aria-roledescription="carousel"
          aria-label={title}
          className="hide-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 pt-1"
        >
          {loading
            ? Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className={slideWidth}>
                  <div className="skeleton aspect-[2/3] w-full rounded-xl" />
                  <div className="mt-2.5 space-y-2">
                    <div className="skeleton h-4 w-4/5" />
                    <div className="skeleton h-3 w-3/5" />
                    <div className="skeleton h-3 w-2/5" />
                  </div>
                </div>
              ))
            : events.map((event, index) => (
                <div key={event.id} className={slideWidth}>
                  <PosterEventCard event={event} index={index} onBook={onBook} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};
