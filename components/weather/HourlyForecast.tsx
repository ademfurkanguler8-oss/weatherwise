'use client';

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HourlyForecast as HourlyForecastItem, Locale, TempUnit } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { convertTemp, formatDateTime, formatTemp } from '@/lib/utils/format';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly?: HourlyForecastItem[];
  unit: TempUnit;
  locale: Locale;
  isLoading: boolean;
}

export function HourlyForecast({
  hourly,
  unit,
  locale,
  isLoading,
}: HourlyForecastProps) {
  const t = DICTIONARY[locale];

  if (isLoading) {
    return (
      <div className="animate-pulse rounded-2xl border border-white/20 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-3 h-5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (!hourly || hourly.length === 0) return null;

  const chartData = hourly.map((item) => ({
    timeLabel: formatDateTime(item.time, 'HH:mm', locale),
    temp: convertTemp(item.temp, unit),
    pop: item.pop,
  }));

  return (
    <section
      aria-label={t.hourlyForecast}
      className="rounded-2xl border border-white/30 bg-white/75 p-5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/75"
    >
      <h3 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {t.hourlyForecast}
      </h3>

      <div className="mb-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {hourly.slice(0, 8).map((item) => (
          <div
            key={item.time}
            className="flex flex-col items-center rounded-xl border border-slate-200/70 bg-white/60 px-2 py-2.5 text-center dark:border-slate-800 dark:bg-slate-800/60"
          >
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {formatDateTime(item.time, 'HH:mm', locale)}
            </span>
            <WeatherIcon condition={item.condition} className="my-1.5 h-6 w-6" />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {formatTemp(item.temp, unit)}
            </span>
            <span className="mt-0.5 text-[10px] text-sky-600 dark:text-sky-400">
              %{item.pop}
            </span>
          </div>
        ))}
      </div>

      <div className="h-36 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="timeLabel"
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              domain={['dataMin - 2', 'dataMax + 2']}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid rgba(148,163,184,0.2)',
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                color: '#f8fafc',
                fontSize: '12px',
              }}
              formatter={(value) => [`${value}°${unit}`, t.layers.temp_new]}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="#0ea5e9"
              strokeWidth={2.5}
              fill="url(#tempGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
