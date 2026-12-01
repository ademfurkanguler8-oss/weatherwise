'use client';

import { RefreshCw, Sparkles } from 'lucide-react';
import type { ActivityFilterState, ActivitySuggestion, Locale, POI } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { cn } from '@/lib/utils/cn';
import { ActivityCard } from './ActivityCard';
import { ActivityFilters } from './ActivityFilters';

interface ActivityListProps {
  suggestions: ActivitySuggestion[];
  filters: ActivityFilterState;
  onFiltersChange: (next: ActivityFilterState) => void;
  favoriteIds: string[];
  onToggleFavorite: (poi: POI) => void;
  onSelectPoi: (poiId: string) => void;
  onRefresh: () => void;
  locale: Locale;
  isLoading: boolean;
}

export function ActivityList({
  suggestions,
  filters,
  onFiltersChange,
  favoriteIds,
  onToggleFavorite,
  onSelectPoi,
  onRefresh,
  locale,
  isLoading,
}: ActivityListProps) {
  const t = DICTIONARY[locale];

  return (
    <section
      aria-label={t.activitiesTitle}
      className="space-y-4 rounded-2xl border border-white/30 bg-white/75 p-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/75"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sky-500" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {t.activitiesTitle}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white/70 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800/70">
            <button
              type="button"
              onClick={() =>
                onFiltersChange({ ...filters, onlyFavorites: false })
              }
              className={cn(
                'rounded-md px-2.5 py-1 font-medium transition',
                !filters.onlyFavorites
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              )}
            >
              {t.allTab}
            </button>
            <button
              type="button"
              onClick={() =>
                onFiltersChange({ ...filters, onlyFavorites: true })
              }
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition',
                filters.onlyFavorites
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              )}
            >
              {t.favoritesTab}
              <span className="rounded-full bg-black/15 px-1.5 text-[10px]">
                {favoriteIds.length}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            aria-label={t.refresh}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/80 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <ActivityFilters
        filters={filters}
        onChange={onFiltersChange}
        locale={locale}
      />

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : suggestions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
            {t.noActivities}
          </p>
          <button
            type="button"
            onClick={() =>
              onFiltersChange({
                category: 'all',
                maxDistance: 5000,
                indoorFilter: 'all',
                onlyFavorites: false,
                sortBy: 'score',
              })
            }
            className="rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
          >
            {t.expandSearch}
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {suggestions.map((suggestion) => (
            <ActivityCard
              key={suggestion.poi.id}
              suggestion={suggestion}
              locale={locale}
              isFavorite={favoriteIds.includes(suggestion.poi.id)}
              onToggleFavorite={() => onToggleFavorite(suggestion.poi)}
              onSelectPoi={() => onSelectPoi(suggestion.poi.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
