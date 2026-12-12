import { useState } from 'react';
import {
  CalendarRange,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { categories } from '../utils/categories';

export interface FilterFormState {
  name: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

export const emptyFilters: FilterFormState = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

interface SearchFiltersProps {
  value: FilterFormState;
  onChange: (value: FilterFormState) => void;
  onSubmit: () => void;
  onReset: () => void;
  loading?: boolean;
  cities?: string[];
  city?: string;
  onCityChange?: (city: string) => void;
}

const countActive = (filters: FilterFormState) =>
  Object.values(filters).filter((value) => value.trim() !== '').length;

export const SearchFilters = ({
  value,
  onChange,
  onSubmit,
  onReset,
  loading = false,
  cities = [],
  city,
  onCityChange,
}: SearchFiltersProps) => {
  const [advanced, setAdvanced] = useState(false);
  const activeCount = countActive(value);

  const update = (field: keyof FilterFormState, next: string) => {
    onChange({ ...value, [field]: next });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="relative z-20"
      aria-label="Search events"
    >
      <div className="rounded-[1.6rem] border-2 border-ink bg-white p-2 shadow-[5px_6px_0_#1a1712] sm:rounded-full">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {onCityChange && (
            <>
              <label className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 sm:w-44">
                <MapPin className="h-4 w-4 shrink-0 text-brand" />
                <select
                  value={city ?? ''}
                  onChange={(event) => onCityChange(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm font-extrabold text-ink outline-none"
                  aria-label="Choose city"
                  title="Choose a city to see shows near you"
                >
                  {cities.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <span className="hidden h-8 w-px bg-ink/10 sm:block" aria-hidden="true" />
            </>
          )}

          <label className="flex min-w-0 flex-1 items-center gap-3 rounded-full px-4 py-2.5 focus-within:bg-sun/10">
            <Search className="h-5 w-5 shrink-0 text-ink/45" />
            <input
              value={value.name}
              onChange={(event) => update('name', event.target.value)}
              placeholder="Search event or category…"
              className="min-w-0 flex-1 bg-transparent text-sm font-bold text-ink outline-none placeholder:font-semibold placeholder:text-ink/40"
              aria-label="Event name"
            />
          </label>

          <span className="hidden h-8 w-px bg-ink/10 sm:block" aria-hidden="true" />

          <label className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 sm:w-48">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-ink/40" />
            <select
              value={value.category}
              onChange={(event) => update('category', event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm font-extrabold text-ink outline-none"
              aria-label="Category"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="btn-mint shrink-0 justify-center rounded-full border-2 border-ink px-6 py-3 sm:px-7"
            disabled={loading}
          >
            <Search className="h-4 w-4" />
            {loading ? 'Searching…' : 'Find events'}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-start">
        <button
          type="button"
          onClick={() => setAdvanced((current) => !current)}
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-extrabold text-ink/70 transition hover:text-ink"
          aria-expanded={advanced}
        >
          {advanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          More filters
          {activeCount > 0 && (
            <span className="ml-1 rounded-full border border-ink bg-ink px-2 py-0.5 text-[10px] font-extrabold text-white">
              {activeCount} active
            </span>
          )}
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => {
              onReset();
              setAdvanced(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-extrabold text-ink/70 transition hover:text-brand"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear all
          </button>
        )}
      </div>

      {advanced && (
        <div className="mt-3 rounded-[1.5rem] border-2 border-ink bg-white p-4 shadow-[4px_5px_0_rgba(26,23,18,0.9)] sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="field-label flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand" /> Venue
              </span>
              <input
                value={value.venue}
                onChange={(event) => update('venue', event.target.value)}
                placeholder="Any venue"
                className="field-input"
              />
            </label>

            <label className="block">
              <span className="field-label flex items-center gap-1.5">
                <CalendarRange className="h-3.5 w-3.5 text-brand" /> From date
              </span>
              <input
                type="date"
                value={value.startDate}
                onChange={(event) => update('startDate', event.target.value)}
                className="field-input"
              />
            </label>

            <label className="block">
              <span className="field-label flex items-center gap-1.5">
                <CalendarRange className="h-3.5 w-3.5 text-brand" /> To date
              </span>
              <input
                type="date"
                value={value.endDate}
                onChange={(event) => update('endDate', event.target.value)}
                className="field-input"
              />
            </label>

            <div>
              <span className="field-label flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5 text-brand" /> Price range
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={value.minPrice}
                  onChange={(event) => update('minPrice', event.target.value)}
                  placeholder="Min"
                  className="field-input min-w-0 px-3"
                  aria-label="Minimum price"
                />
                <span className="text-ink/30">–</span>
                <input
                  type="number"
                  min={0}
                  value={value.maxPrice}
                  onChange={(event) => update('maxPrice', event.target.value)}
                  placeholder="Max"
                  className="field-input min-w-0 px-3"
                  aria-label="Maximum price"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
