import type { ActivityCategory, WeatherCondition } from '@/types';

/**
 * Her aktivite kategorisinin hava koşullarına göre 0-100 arası uygunluk matrisi.
 */
export const suitabilityMatrix: Record<
  ActivityCategory,
  Record<WeatherCondition, number>
> = {
  outdoor: {
    clear: 100,
    clouds: 80,
    rain: 20,
    drizzle: 40,
    thunderstorm: 0,
    snow: 30,
    mist: 50,
    fog: 40,
  },
  indoor: {
    clear: 40,
    clouds: 60,
    rain: 100,
    drizzle: 90,
    thunderstorm: 100,
    snow: 90,
    mist: 80,
    fog: 80,
  },
  water: {
    clear: 90,
    clouds: 50,
    rain: 10,
    drizzle: 20,
    thunderstorm: 0,
    snow: 0,
    mist: 30,
    fog: 20,
  },
  sport: {
    clear: 90,
    clouds: 80,
    rain: 30,
    drizzle: 40,
    thunderstorm: 0,
    snow: 40,
    mist: 50,
    fog: 40,
  },
  culture: {
    clear: 70,
    clouds: 80,
    rain: 90,
    drizzle: 85,
    thunderstorm: 90,
    snow: 80,
    mist: 70,
    fog: 70,
  },
  food: {
    clear: 80,
    clouds: 80,
    rain: 90,
    drizzle: 85,
    thunderstorm: 85,
    snow: 80,
    mist: 70,
    fog: 70,
  },
  nature: {
    clear: 100,
    clouds: 75,
    rain: 15,
    drizzle: 30,
    thunderstorm: 0,
    snow: 50,
    mist: 40,
    fog: 30,
  },
};

export function mapOpenWeatherCondition(main?: string, id?: number): WeatherCondition {
  if (typeof id === 'number') {
    if (id >= 200 && id < 300) return 'thunderstorm';
    if (id >= 300 && id < 400) return 'drizzle';
    if (id >= 500 && id < 600) return 'rain';
    if (id >= 600 && id < 700) return 'snow';
    if (id === 701) return 'mist';
    if (id === 741) return 'fog';
    if (id > 700 && id < 800) return 'mist';
    if (id === 800) return 'clear';
    if (id > 800) return 'clouds';
  }

  const normalized = (main ?? '').toLowerCase();
  if (normalized.includes('thunder')) return 'thunderstorm';
  if (normalized.includes('drizzle')) return 'drizzle';
  if (normalized.includes('rain')) return 'rain';
  if (normalized.includes('snow')) return 'snow';
  if (normalized.includes('fog')) return 'fog';
  if (normalized.includes('mist') || normalized.includes('haze')) return 'mist';
  if (normalized.includes('cloud')) return 'clouds';
  return 'clear';
}
