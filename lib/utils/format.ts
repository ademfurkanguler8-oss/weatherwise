import { format } from 'date-fns';
import { tr, enUS } from 'date-fns/locale';
import type { Locale, TempUnit } from '@/types';

export function convertTemp(tempC: number, unit: TempUnit): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatTemp(tempC: number, unit: TempUnit): string {
  return `${convertTemp(tempC, unit)}°${unit}`;
}

export function formatDateTime(
  timestampMs: number,
  pattern: string,
  locale: Locale = 'tr'
): string {
  return format(new Date(timestampMs), pattern, {
    locale: locale === 'tr' ? tr : enUS,
  });
}

export function getWindDirection(deg: number, locale: Locale = 'tr'): string {
  const dirsTr = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  const dirsEn = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return locale === 'tr' ? dirsTr[idx] : dirsEn[idx];
}

export interface AqiBadgeInfo {
  label: string;
  colorClass: string;
  dotClass: string;
}

export function getAqiInfo(
  aqiLevel: 1 | 2 | 3 | 4 | 5 = 1,
  locale: Locale = 'tr'
): AqiBadgeInfo {
  const map: Record<1 | 2 | 3 | 4 | 5, { tr: string; en: string; colorClass: string; dotClass: string }> = {
    1: {
      tr: 'İyi',
      en: 'Good',
      colorClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      dotClass: 'bg-emerald-500',
    },
    2: {
      tr: 'Orta',
      en: 'Fair',
      colorClass: 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30',
      dotClass: 'bg-lime-500',
    },
    3: {
      tr: 'Kötü',
      en: 'Moderate',
      colorClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      dotClass: 'bg-amber-500',
    },
    4: {
      tr: 'Sağlıksız',
      en: 'Poor',
      colorClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
      dotClass: 'bg-orange-500',
    },
    5: {
      tr: 'Tehlikeli',
      en: 'Very Poor',
      colorClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
      dotClass: 'bg-rose-500',
    },
  };

  const entry = map[aqiLevel] ?? map[1];
  return {
    label: locale === 'tr' ? entry.tr : entry.en,
    colorClass: entry.colorClass,
    dotClass: entry.dotClass,
  };
}
