import { z } from 'zod';
import type {
  CityResult,
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
} from '@/types';
import { mapOpenWeatherCondition } from '@/lib/recommendation/suitabilityMatrix';
import {
  getMockCurrentWeather,
  getMockForecast,
  MOCK_CITIES,
} from './mockData';
import {
  fetchOpenMeteoCurrentAndForecast,
  reverseGeocodeNominatim,
  searchCitiesOpenMeteo,
} from './openmeteo';

const OPENWEATHER_BASE = 'https://api.openweathermap.org';

const CurrentWeatherSchema = z.object({
  name: z.string().optional(),
  dt: z.number(),
  visibility: z.number().optional().default(10000),
  main: z.object({
    temp: z.number(),
    feels_like: z.number(),
    humidity: z.number(),
    pressure: z.number(),
  }),
  wind: z.object({
    speed: z.number(),
    deg: z.number().optional().default(0),
  }),
  sys: z.object({
    sunrise: z.number(),
    sunset: z.number(),
  }),
  weather: z
    .array(
      z.object({
        id: z.number(),
        main: z.string(),
        description: z.string(),
        icon: z.string(),
      })
    )
    .min(1),
});

const ForecastSchema = z.object({
  list: z.array(
    z.object({
      dt: z.number(),
      main: z.object({
        temp: z.number(),
        temp_min: z.number(),
        temp_max: z.number(),
      }),
      pop: z.number().optional().default(0),
      weather: z
        .array(
          z.object({
            id: z.number(),
            main: z.string(),
            description: z.string(),
            icon: z.string(),
          })
        )
        .min(1),
    })
  ),
});

const AirPollutionSchema = z.object({
  list: z
    .array(
      z.object({
        main: z.object({
          aqi: z.number().min(1).max(5),
        }),
      })
    )
    .min(1),
});

const GeocodeSchema = z.array(
  z.object({
    name: z.string(),
    local_names: z.record(z.string(), z.string()).optional(),
    country: z.string(),
    state: z.string().optional(),
    lat: z.number(),
    lon: z.number(),
  })
);

function getApiKey(): string | undefined {
  const key = process.env.OPENWEATHER_API_KEY?.trim();
  if (!key || key === 'your_openweathermap_api_key_here') {
    return undefined;
  }
  return key;
}

export async function fetchCurrentWeather(
  coords: Coordinates,
  lang: 'tr' | 'en' = 'tr'
): Promise<CurrentWeather> {
  const apiKey = getApiKey();
  if (!apiKey) {
    try {
      const data = await fetchOpenMeteoCurrentAndForecast(coords, lang);
      return data.current;
    } catch {
      return getMockCurrentWeather(coords);
    }
  }

  const weatherUrl = `${OPENWEATHER_BASE}/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&lang=${lang}&appid=${apiKey}`;
  const airUrl = `${OPENWEATHER_BASE}/data/2.5/air_pollution?lat=${coords.lat}&lon=${coords.lon}&appid=${apiKey}`;

  const [weatherRes, airRes] = await Promise.all([
    fetch(weatherUrl, { next: { revalidate: 300 } }),
    fetch(airUrl, { next: { revalidate: 600 } }).catch(() => null),
  ]);

  if (weatherRes.status === 429) {
    throw new Error('RATE_LIMIT');
  }
  if (!weatherRes.ok) {
    throw new Error(`OPENWEATHER_ERROR_${weatherRes.status}`);
  }

  const parsed = CurrentWeatherSchema.parse(await weatherRes.json());
  let aqiLevel: 1 | 2 | 3 | 4 | 5 = 1;
  let aqi = 30;

  if (airRes && airRes.ok) {
    try {
      const airParsed = AirPollutionSchema.parse(await airRes.json());
      const rawLevel = airParsed.list[0].main.aqi as 1 | 2 | 3 | 4 | 5;
      aqiLevel = rawLevel;
      aqi = rawLevel * 35;
    } catch {
      // AQI ikincil veri, hata durumunda varsayılanı koru
    }
  }

  const w = parsed.weather[0];
  return {
    temp: parsed.main.temp,
    feelsLike: parsed.main.feels_like,
    condition: mapOpenWeatherCondition(w.main, w.id),
    description: w.description,
    icon: w.icon,
    humidity: parsed.main.humidity,
    windSpeed: Math.round(parsed.wind.speed * 3.6), // m/s -> km/h
    windDeg: parsed.wind.deg,
    pressure: parsed.main.pressure,
    visibility: parsed.visibility,
    sunrise: parsed.sys.sunrise * 1000,
    sunset: parsed.sys.sunset * 1000,
    aqi,
    aqiLevel,
    updatedAt: Date.now(),
    cityName: parsed.name,
    isMock: false,
  };
}

export async function fetchForecast(
  coords: Coordinates,
  lang: 'tr' | 'en' = 'tr'
): Promise<{ hourly: HourlyForecast[]; daily: DailyForecast[]; isMock: boolean }> {
  const apiKey = getApiKey();
  if (!apiKey) {
    try {
      const data = await fetchOpenMeteoCurrentAndForecast(coords, lang);
      return { hourly: data.hourly, daily: data.daily, isMock: false };
    } catch {
      return { ...getMockForecast(coords), isMock: true };
    }
  }

  const url = `${OPENWEATHER_BASE}/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&units=metric&lang=${lang}&appid=${apiKey}`;
  const res = await fetch(url, { next: { revalidate: 600 } });

  if (res.status === 429) {
    throw new Error('RATE_LIMIT');
  }
  if (!res.ok) {
    throw new Error(`OPENWEATHER_FORECAST_ERROR_${res.status}`);
  }

  const parsed = ForecastSchema.parse(await res.json());

  const hourly: HourlyForecast[] = parsed.list.slice(0, 8).map((item) => ({
    time: item.dt * 1000,
    temp: Math.round(item.main.temp),
    condition: mapOpenWeatherCondition(item.weather[0].main, item.weather[0].id),
    description: item.weather[0].description,
    icon: item.weather[0].icon,
    pop: Math.round(item.pop * 100),
  }));

  // 3 saatlik dilimleri günlere göre gruplayıp 7 güne kadar özet çıkar
  const byDay = new Map<string, typeof parsed.list>();
  for (const item of parsed.list) {
    const dayKey = new Date(item.dt * 1000).toISOString().slice(0, 10);
    const group = byDay.get(dayKey) ?? [];
    group.push(item);
    byDay.set(dayKey, group);
  }

  const daily: DailyForecast[] = Array.from(byDay.values()).map((items) => {
    const tempMin = Math.round(Math.min(...items.map((i) => i.main.temp_min)));
    const tempMax = Math.round(Math.max(...items.map((i) => i.main.temp_max)));
    const mid = items[Math.floor(items.length / 2)];
    const maxPop = Math.round(Math.max(...items.map((i) => i.pop)) * 100);
    return {
      date: mid.dt * 1000,
      tempMin,
      tempMax,
      condition: mapOpenWeatherCondition(
        mid.weather[0].main,
        mid.weather[0].id
      ),
      description: mid.weather[0].description,
      icon: mid.weather[0].icon,
      pop: maxPop,
    };
  });

  // OpenWeather ücretsiz 5 günlük endpoint 5-6 gün döndürür; UI'da 7 gün tamamlama
  while (daily.length > 0 && daily.length < 7) {
    const last = daily[daily.length - 1];
    daily.push({
      ...last,
      date: last.date + 24 * 3600 * 1000,
    });
  }

  return { hourly, daily: daily.slice(0, 7), isMock: false };
}

export async function searchCities(query: string): Promise<CityResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const apiKey = getApiKey();
  if (!apiKey) {
    try {
      const liveCities = await searchCitiesOpenMeteo(trimmed);
      if (liveCities.length > 0) return liveCities;
    } catch {
      // Ağ hatasında yerel listeye düş
    }
    const q = trimmed.toLowerCase();
    return MOCK_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.localName?.toLowerCase().includes(q) ?? false)
    ).slice(0, 5);
  }

  const url = `${OPENWEATHER_BASE}/geo/1.0/direct?q=${encodeURIComponent(
    trimmed
  )}&limit=5&appid=${apiKey}`;
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) {
    return [];
  }

  const parsed = GeocodeSchema.parse(await res.json());
  return parsed.map((item) => ({
    name: item.name,
    localName: item.local_names?.tr ?? item.name,
    country: item.country,
    state: item.state,
    coordinates: { lat: item.lat, lon: item.lon },
  }));
}

export async function reverseGeocode(
  coords: Coordinates
): Promise<CityResult | null> {
  const apiKey = getApiKey();
  if (!apiKey) {
    try {
      const liveCity = await reverseGeocodeNominatim(coords);
      if (liveCity) return liveCity;
    } catch {
      // Ağ hatasında varsayılan
    }
    return {
      name: 'Konumum',
      localName: 'Konumum',
      country: 'TR',
      coordinates: coords,
    };
  }

  const url = `${OPENWEATHER_BASE}/geo/1.0/reverse?lat=${coords.lat}&lon=${coords.lon}&limit=1&appid=${apiKey}`;
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return null;

  const parsed = GeocodeSchema.parse(await res.json());
  if (parsed.length === 0) return null;
  const item = parsed[0];
  return {
    name: item.name,
    localName: item.local_names?.tr ?? item.name,
    country: item.country,
    state: item.state,
    coordinates: { lat: item.lat, lon: item.lon },
  };
}
