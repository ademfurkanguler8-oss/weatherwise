'use client';

import {
  Cloud,
  CloudRain,
  Compass,
  Droplet,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import type { CurrentWeather, Locale, TempUnit } from '@/types';
import {
  computeDewPoint,
  getDaylightProgress,
  getMoonPhase,
} from '@/lib/utils/astronomy';
import { formatDateTime, formatTemp } from '@/lib/utils/format';

interface AtmosphereAstronomyPanelProps {
  weather?: CurrentWeather;
  unit: TempUnit;
  locale: Locale;
  isLoading: boolean;
}

function getDewComfort(dewPointC: number, locale: Locale): string {
  if (dewPointC < 10) return locale === 'tr' ? 'Kuru & Ferah' : 'Dry & Crisp';
  if (dewPointC <= 16) return locale === 'tr' ? 'Konforlu' : 'Comfortable';
  if (dewPointC <= 20) return locale === 'tr' ? 'Hafif Nemli' : 'Slightly Humid';
  return locale === 'tr' ? 'Bunaltıcı' : 'Muggy';
}

function getUvLabel(uv: number, locale: Locale): string {
  if (uv <= 2) return locale === 'tr' ? 'Düşük' : 'Low';
  if (uv <= 5) return locale === 'tr' ? 'Orta' : 'Moderate';
  if (uv <= 7) return locale === 'tr' ? 'Yüksek' : 'High';
  if (uv <= 10) return locale === 'tr' ? 'Çok Yüksek' : 'Very High';
  return locale === 'tr' ? 'Aşırı' : 'Extreme';
}

export function AtmosphereAstronomyPanel({
  weather,
  unit,
  locale,
  isLoading,
}: AtmosphereAstronomyPanelProps) {
  const title =
    locale === 'tr' ? 'Atmosfer & Astronomi' : 'Atmosphere & Astronomy';

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 rounded-2xl border border-white/20 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="h-5 w-44 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (!weather) return null;

  const moon = getMoonPhase(new Date(), locale);
  const daylight = getDaylightProgress(weather.sunrise, weather.sunset);
  const dewPointC =
    weather.dewPoint ?? computeDewPoint(weather.temp, weather.humidity);
  const uvValue = weather.uvIndex ?? 0;

  return (
    <section
      aria-label={title}
      className="space-y-4 rounded-2xl border border-white/30 bg-white/75 p-5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/75"
    >
      <div className="flex items-center gap-2">
        <Compass className="h-4 w-4 text-sky-500" />
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {title}
        </h3>
      </div>

      {/* Gün Işığı & Ay Evresi */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
              <Sun className="h-4 w-4 text-amber-500" />
              {locale === 'tr' ? 'Gün Işığı Süresi' : 'Daylight Duration'}
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {daylight.durationHours}
              {locale === 'tr' ? ' sa ' : 'h '}
              {daylight.durationMinutes}
              {locale === 'tr' ? ' dk' : 'm'}
            </span>
          </div>

          <div className="my-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-indigo-500 transition-all"
              style={{ width: `${daylight.progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Sunrise className="h-3.5 w-3.5 text-amber-500" />
              {formatDateTime(weather.sunrise, 'HH:mm', locale)}
            </span>
            <span className="text-[11px] text-slate-400">
              {daylight.isDaylight
                ? `%${daylight.progressPercent}`
                : locale === 'tr'
                  ? 'Gece'
                  : 'Night'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Sunset className="h-3.5 w-3.5 text-orange-500" />
              {formatDateTime(weather.sunset, 'HH:mm', locale)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Moon className="h-4 w-4 text-indigo-400" />
              {locale === 'tr' ? 'Ay Evresi' : 'Moon Phase'}
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-white">
              {moon.name}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {locale === 'tr' ? 'Aydınlanma' : 'Illumination'}:{' '}
              <span className="font-semibold">%{moon.illumination}</span> •{' '}
              {moon.ageDays} {locale === 'tr' ? 'gün' : 'days'}
            </div>
          </div>
          <div className="text-4xl" aria-hidden="true">
            {moon.emoji}
          </div>
        </div>
      </div>

      {/* Atmosferik Detay Kartları */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <DetailTile
          icon={<Droplet className="h-4 w-4 text-sky-500" />}
          label={locale === 'tr' ? 'Çiğ Noktası' : 'Dew Point'}
          value={formatTemp(dewPointC, unit)}
          sub={getDewComfort(dewPointC, locale)}
        />
        <DetailTile
          icon={<Wind className="h-4 w-4 text-teal-500" />}
          label={locale === 'tr' ? 'Rüzgâr Hamlesi' : 'Wind Gusts'}
          value={`${weather.windGusts ?? Math.round(weather.windSpeed * 1.4)} km/h`}
          sub={`${locale === 'tr' ? 'Sürekli' : 'Sustained'}: ${weather.windSpeed} km/h`}
        />
        <DetailTile
          icon={<Cloud className="h-4 w-4 text-slate-400" />}
          label={locale === 'tr' ? 'Bulutluluk' : 'Cloud Cover'}
          value={`%${weather.cloudCover ?? (weather.condition === 'clear' ? 5 : 65)}`}
          sub={weather.description}
        />
        <DetailTile
          icon={<CloudRain className="h-4 w-4 text-blue-500" />}
          label={locale === 'tr' ? 'Anlık Yağış' : 'Precipitation'}
          value={`${weather.precipitation ?? 0} mm`}
          sub={
            (weather.precipitation ?? 0) > 0
              ? locale === 'tr'
                ? 'Aktif yağış'
                : 'Active rain'
              : locale === 'tr'
                ? 'Yağış yok'
                : 'No rain'
          }
        />
        <DetailTile
          icon={<Sun className="h-4 w-4 text-amber-500" />}
          label={locale === 'tr' ? 'UV İndeksi' : 'UV Index'}
          value={`${uvValue}`}
          sub={getUvLabel(uvValue, locale)}
        />
        <DetailTile
          icon={<Compass className="h-4 w-4 text-indigo-500" />}
          label={locale === 'tr' ? 'Atmosfer Basıncı' : 'Pressure'}
          value={`${weather.pressure} hPa`}
          sub={
            weather.pressure >= 1013
              ? locale === 'tr'
                ? 'Yüksek basınç'
                : 'High pressure'
              : locale === 'tr'
                ? 'Alçak basınç'
                : 'Low pressure'
          }
        />
      </div>
    </section>
  );
}

function DetailTile({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white/60 p-3 dark:border-slate-800 dark:bg-slate-800/50">
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
        {value}
      </div>
      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
        {sub}
      </div>
    </div>
  );
}
