'use client';

import type {
  ActivityCategory,
  ActivityFilterState,
  IndoorFilter,
  Locale,
  SortOption,
} from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { cn } from '@/lib/utils/cn';

const CATEGORIES: Array<ActivityCategory | 'all'> = [
  'all',
  'outdoor',
  'indoor',
  'nature',
  'culture',
  'food',
  'sport',
  'water',
];

const DISTANCES = [500, 1000, 2000, 5000];

interface ActivityFiltersProps {
  filters: ActivityFilterState;
  onChange: (next: ActivityFilterState) => void;
  locale: Locale;
}

export function ActivityFilters({
  filters,
  onChange,
  locale,
}: ActivityFiltersProps) {
  const t = DICTIONARY[locale];

  return (
    <div className="space-y-3 rounded-xl border border-slate-200/70 bg-white/60 p-3 dark:border-slate-800 dark:bg-slate-800/40">
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onChange({ ...filters, category: cat })}
            className={cn(
              'rounded-lg px-2.5 py-1 text-xs font-medium transition',
              filters.category === cat
                ? 'bg-sky-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            )}
          >
            {t.categories[cat]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <select
          aria-label={t.maxDistance}
          value={filters.maxDistance}
          onChange={(e) =>
            onChange({ ...filters, maxDistance: Number(e.target.value) })
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {DISTANCES.map((d) => (
            <option key={d} value={d}>
              {d < 1000 ? `${d} m` : `${d / 1000} km`}
            </option>
          ))}
        </select>

        <select
          aria-label="Indoor or outdoor"
          value={filters.indoorFilter}
          onChange={(e) =>
            onChange({
              ...filters,
              indoorFilter: e.target.value as IndoorFilter,
            })
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="all">{t.all}</option>
          <option value="indoor">{t.indoor}</option>
          <option value="outdoor">{t.outdoor}</option>
        </select>

        <select
          aria-label={t.sortBy}
          value={filters.sortBy}
          onChange={(e) =>
            onChange({ ...filters, sortBy: e.target.value as SortOption })
          }
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="score">{t.score}</option>
          <option value="distance">{t.distance}</option>
          <option value="name">{t.name}</option>
        </select>
      </div>
    </div>
  );
}
