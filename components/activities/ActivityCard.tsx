'use client';

import { motion } from 'framer-motion';
import {
  AlertCircle,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
} from 'lucide-react';
import type { ActivitySuggestion, Locale } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { formatDistance } from '@/lib/utils/distance';
import { cn } from '@/lib/utils/cn';

interface ActivityCardProps {
  suggestion: ActivitySuggestion;
  locale: Locale;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onSelectPoi?: () => void;
}

export function ActivityCard({
  suggestion,
  locale,
  isFavorite,
  onToggleFavorite,
  onSelectPoi,
}: ActivityCardProps) {
  const t = DICTIONARY[locale];
  const { poi, score, reason, warning, estimatedDuration } = suggestion;

  const scoreColor =
    score >= 80
      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
      : score >= 55
        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
        : 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30';

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      onClick={onSelectPoi}
      className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm transition hover:border-sky-400/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="truncate text-base font-semibold text-slate-900 dark:text-white">
            {poi.name}
          </h4>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-md bg-sky-500/10 px-2 py-0.5 font-medium text-sky-700 dark:text-sky-300">
              {t.categories[poi.category]}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {poi.indoor ? t.indoor : t.outdoor}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-xs font-bold',
              scoreColor
            )}
            title={t.suitability}
          >
            {score}/100
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-full border transition',
              isFavorite
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-500'
                : 'border-slate-200 text-slate-400 hover:text-rose-500 dark:border-slate-700'
            )}
          >
            <Heart
              className={cn('h-4 w-4', isFavorite && 'fill-current')}
            />
          </button>
        </div>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        {reason}
      </p>

      {warning && (
        <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{warning}</span>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {formatDistance(poi.distance, locale)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {estimatedDuration} {t.minutes}
          </span>
        </div>

        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${poi.coordinates.lat},${poi.coordinates.lon}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 font-medium text-sky-600 hover:underline dark:text-sky-400"
        >
          {t.directions}
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </motion.article>
  );
}
