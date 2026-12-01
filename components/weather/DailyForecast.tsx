'use client';

import { Droplets } from 'lucide-react';
import type { DailyForecast as DailyForecastItem, Locale, TempUnit } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { formatDateTime, formatTemp } from '@/lib/utils/format';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily?: DailyForecastItem[];
  unit: TempUnit;
  locale: Locale;
  isLoading: boolean;
}

export function DailyForecast({
  daily,
  unit,
  locale,
  isLoading,
}: DailyForecastProps) {
  const t = DICTIONARY[locale];

  if (isLoading) {
    return (
      <div className="animate-pulse rounded-2xl border border-white/20 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-3 h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (!daily || daily.length === 0) return null;

  return (
    <section
      aria-label={t.dailyForecast}
      className="rounded-2xl border border-white/30 bg-white/75 p-5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/75"
    >
      <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {t.dailyForecast}
      </h3>
      <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
        {daily.map((day, idx) => (
          <div
            key={day.date}
            className="flex items-center justify-between py-2.5 text-sm"
          >
            <span className="w-24 font-medium capitalize text-slate-700 dark:text-slate-200">
              {idx === 0
                ? locale === 'tr'
                  ? 'Bugün'
                  : 'Today'
                : formatDateTime(day.date, 'EEE, d MMM', locale)}
            </span>

            <div className="flex items-center gap-2">
              <WeatherIcon condition={day.condition} className="h-5 w-5" />
              <span className="inline-flex items-center gap-0.5 text-xs text-sky-600 dark:text-sky-400">
                <Droplets className="h-3 w-3" />
                %{day.pop}
              </span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <span className="text-slate-400 dark:text-slate-500">
                {formatTemp(day.tempMin, unit)}
              </span>
              <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 sm:block">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-sky-400 to-amber-400" />
              </div>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatTemp(day.tempMax, unit)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
