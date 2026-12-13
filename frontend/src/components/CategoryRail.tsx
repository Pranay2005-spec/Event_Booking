import { LayoutGrid } from 'lucide-react';
import { categoryNav } from '../utils/categories';

interface CategoryRailProps {
  value: string;
  onChange: (category: string) => void;
}

/**
 * Horizontally scrolling category strip used inside the events carousel —
 * one tap filters the poster rail without leaving the results section.
 */
export const CategoryRail = ({ value, onChange }: CategoryRailProps) => {
  const chipBase =
    'inline-flex shrink-0 snap-start items-center gap-2 rounded-full border-2 px-3 py-1.5 transition sm:px-3.5 sm:py-2';
  const chipIdle =
    'border-ink/12 bg-white text-ink hover:-translate-y-0.5 hover:border-ink hover:shadow-[2px_3px_0_#1a1712]';
  const chipActive = 'border-ink bg-sun text-ink shadow-[2px_3px_0_#1a1712]';

  return (
    <div
      data-category-rail
      role="group"
      aria-label="Filter events by category"
      className="hide-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 pt-0.5"
    >
      <button
        type="button"
        onClick={() => onChange('')}
        aria-pressed={value === ''}
        className={`${chipBase} ${value === '' ? chipActive : chipIdle}`}
      >
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink/5">
          <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
        <span className="whitespace-nowrap text-[11px] font-extrabold">All events</span>
      </button>

      {categoryNav.map((category) => {
        const active = value === category.value;
        return (
          <button
            key={category.value}
            type="button"
            onClick={() => onChange(category.value)}
            aria-pressed={active}
            className={`${chipBase} ${active ? chipActive : chipIdle}`}
          >
            <span
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-ink/10 bg-white"
              style={{ color: category.color }}
            >
              <category.icon className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <span className="whitespace-nowrap text-[11px] font-extrabold">
              {category.short}
            </span>
          </button>
        );
      })}
    </div>
  );
};
