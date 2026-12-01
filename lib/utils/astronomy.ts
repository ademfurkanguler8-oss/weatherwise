import type { Locale } from '@/types';

const SYNODIC_MONTH = 29.53058867;
// Bilinen yeni ay referansı: 2000-01-06 18:14 UTC
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

export interface MoonPhaseInfo {
  name: string;
  illumination: number; // 0 - 100
  ageDays: number;
  emoji: string;
}

export function getMoonPhase(
  date: Date = new Date(),
  locale: Locale = 'tr'
): MoonPhaseInfo {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON_MS) / (1000 * 60 * 60 * 24);
  const ageDays = ((daysSince % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phaseRatio = ageDays / SYNODIC_MONTH;
  const illumination = Math.round(
    ((1 - Math.cos(2 * Math.PI * phaseRatio)) / 2) * 100
  );

  const phases: Array<{
    maxRatio: number;
    tr: string;
    en: string;
    emoji: string;
  }> = [
    { maxRatio: 0.0625, tr: 'Yeni Ay', en: 'New Moon', emoji: '🌑' },
    { maxRatio: 0.1875, tr: 'Hilal (Büyüyen)', en: 'Waxing Crescent', emoji: '🌒' },
    { maxRatio: 0.3125, tr: 'İlk Dördün', en: 'First Quarter', emoji: '🌓' },
    { maxRatio: 0.4375, tr: 'Şişkin Ay (Büyüyen)', en: 'Waxing Gibbous', emoji: '🌔' },
    { maxRatio: 0.5625, tr: 'Dolunay', en: 'Full Moon', emoji: '🌕' },
    { maxRatio: 0.6875, tr: 'Şişkin Ay (Küçülen)', en: 'Waning Gibbous', emoji: '🌖' },
    { maxRatio: 0.8125, tr: 'Son Dördün', en: 'Last Quarter', emoji: '🌗' },
    { maxRatio: 0.9375, tr: 'Hilal (Küçülen)', en: 'Waning Crescent', emoji: '🌘' },
    { maxRatio: 1.01, tr: 'Yeni Ay', en: 'New Moon', emoji: '🌑' },
  ];

  const found = phases.find((p) => phaseRatio < p.maxRatio) ?? phases[0];

  return {
    name: locale === 'tr' ? found.tr : found.en,
    illumination,
    ageDays: Number(ageDays.toFixed(1)),
    emoji: found.emoji,
  };
}

export interface DaylightInfo {
  durationHours: number;
  durationMinutes: number;
  progressPercent: number; // 0 - 100
  isDaylight: boolean;
}

export function getDaylightProgress(
  sunriseMs: number,
  sunsetMs: number,
  nowMs: number = Date.now()
): DaylightInfo {
  const totalMs = Math.max(1, sunsetMs - sunriseMs);
  const totalMinutes = Math.round(totalMs / 60000);
  const durationHours = Math.floor(totalMinutes / 60);
  const durationMinutes = totalMinutes % 60;

  const rawProgress = ((nowMs - sunriseMs) / totalMs) * 100;
  const progressPercent = Math.max(0, Math.min(100, Math.round(rawProgress)));
  const isDaylight = nowMs >= sunriseMs && nowMs <= sunsetMs;

  return {
    durationHours,
    durationMinutes,
    progressPercent,
    isDaylight,
  };
}

/**
 * Magnus formülü ile çiğ noktası (°C) hesaplar.
 */
export function computeDewPoint(tempC: number, humidity: number): number {
  const a = 17.27;
  const b = 237.7;
  const rh = Math.max(1, Math.min(100, humidity));
  const gamma = (a * tempC) / (b + tempC) + Math.log(rh / 100);
  return Math.round((b * gamma) / (a - gamma));
}
