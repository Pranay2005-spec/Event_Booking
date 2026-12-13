import { useState } from 'react';
import type { Event } from '../types';
import { CategoryArtwork } from './CategoryArtwork';

interface EventPosterProps {
  event: Event;
  className?: string;
  compact?: boolean;
}

/**
 * Shows the event's uploaded poster when there is one, falling back to the
 * generated category artwork (also when an image URL fails to load).
 */
export const EventPoster = ({ event, className = '', compact = false }: EventPosterProps) => {
  const [failed, setFailed] = useState(false);

  if (!event.imageUrl || failed) {
    return (
      <CategoryArtwork
        category={event.category}
        code={event.code}
        className={className}
        compact={compact}
      />
    );
  }

  return (
    <div className={`relative isolate overflow-hidden bg-ink/10 ${className}`}>
      <img
        src={event.imageUrl}
        alt={event.name}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
};
