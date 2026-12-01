'use client';

import {
  Droplets,
  Eye,
  Gauge,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import type { CurrentWeather, Locale, TempUnit } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import {
  formatDateTime,
  formatTemp,
  getWindDirection,
} from '@/lib/utils/format';
import { WeatherIcon } from './WeatherIcon';
import { AirQualityBadge } from './AirQualityBadge';

interface CurrentWeatherCardProps {
  weather?: CurrentWeather;
  cityName: string;
  unit: TempUnit;
  locale: Locale;
  isLoading: boolean;
  isError: boolean;
  onRefresh: () => void;
}

export function CurrentWeatherCard({
  weather,
  cityName,
  unit,
  locale,
  isLoading,
  isError,
  onRefresh,
}: CurrentWeatherCardProps) {
  const t = DICTIONARY[locale];

  if (isLoading) {
    return (
      <div
        className="animate-pulse rounded-2xl border border-white/20 bg-white/70 p-6 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/70"
        aria-busy="true"
      >
        <div className="mb-4 h-6 w-40 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mb-6 h-16 w-32 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !weather) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center backdrop-blur-md">
        <p className="mb-3 text-sm font-medium text-slate-800 dark:text-slate-100">
          {t.weatherError}
        </p>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        >
          <RefreshCw className="h-4 w-4" />
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label={cityName}
      className="flex h-full flex-col justify-between rounded-2xl border border-white/30 bg-white/75 p-5 shadow-sm backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/75"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {cityName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.updatedAt}: {formatDateTime(weather.updatedAt, 'HH:mm', locale)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <AirQualityBadge
            aqiLevel={weather.aqiLevel}
            aqi={weather.aqi}
            locale={locale}
            labelPrefix={t.airQuality}
          />
          <button
            type="button"
            onClick={onRefresh}
            aria-label={t.refresh}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/80 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="my-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <WeatherIcon condition={weather.condition} className="h-16 w-16" />
          <div>
            <div className="text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {formatTemp(weather.temp, unit)}
            </div>
            <p className="mt-1 text-sm font-medium capitalize text-slate-600 dark:text-slate-300">
              {weather.description}
            </p>
          </div>
        </div>

        <div className="text-right text-sm text-slate-600 dark:text-slate-300">
          <div>
            {t.feelsLike}:{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatTemp(weather.feelsLike, unit)}
            </span>
          </div>
          {typeof weather.uvIndex === 'number' && (
            <div className="mt-1 inline-flex items-center gap-1 text-xs">
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              <span>
                {t.uvIndex}: {weather.uvIndex}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <MetricBox
          icon={<Droplets className="h-4 w-4 text-sky-500" />}
          label={t.humidity}
          value={`%${weather.humidity}`}
        />
        <MetricBox
          icon={<Wind className="h-4 w-4 text-teal-500" />}
          label={t.wind}
          value={`${weather.windSpeed} km/h ${getWindDirection(weather.windDeg, locale)}`}
        />
        <MetricBox
          icon={<Gauge className="h-4 w-4 text-indigo-500" />}
          label={t.pressure}
          value={`${weather.pressure} hPa`}
        />
        <MetricBox
          icon={<Eye className="h-4 w-4 text-slate-500" />}
          label={t.visibility}
          value={`${(weather.visibility / 1000).toFixed(1)} km`}
        />
        <MetricBox
          icon={<Sunrise className="h-4 w-4 text-amber-500" />}
          label={t.sunrise}
          value={formatDateTime(weather.sunrise, 'HH:mm', locale)}
        />
        <MetricBox
          icon={<Sunset className="h-4 w-4 text-orange-500" />}
          label={t.sunset}
          value={formatDateTime(weather.sunset, 'HH:mm', locale)}
        />
      </div>
    </section>
  );
}

function MetricBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white/60 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
      {icon}
      <div className="min-w-0">
        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
          {label}
        </div>
        <div className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
          {value}
        </div>
      </div>
    </div>
  );
}
