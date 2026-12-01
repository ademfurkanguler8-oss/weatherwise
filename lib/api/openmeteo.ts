import { z } from 'zod';
import type {
  CityResult,
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  WeatherCondition,
} from '@/types';

const OPENMETEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const OPENMETEO_AQI_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const OPENMETEO_GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const OpenMeteoWeatherSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    apparent_temperature: z.number(),
    weather_code: z.number(),
    surface_pressure: z.number(),
    wind_speed_10m: z.number(),
    wind_direction_10m: z.number(),
    wind_gusts_10m: z.number().optional(),
    cloud_cover: z.number().optional(),
    precipitation: z.number().optional(),
    dew_point_2m: z.number().optional(),
    visibility: z.number().optional().default(10000),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    temperature_2m: z.array(z.number()),
    weather_code: z.array(z.number()),
    precipitation_probability: z.array(z.number().nullable()).optional(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
    uv_index_max: z.array(z.number().nullable()).optional(),
    precipitation_probability_max: z.array(z.number().nullable()).optional(),
  }),
});

const OpenMeteoAqiSchema = z.object({
  current: z.object({
    us_aqi: z.number().nullable().optional(),
    european_aqi: z.number().nullable().optional(),
  }),
});

const OpenMeteoGeocodeSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        country_code: z.string().optional().default(''),
        admin1: z.string().optional(),
        latitude: z.number(),
        longitude: z.number(),
      })
    )
    .optional(),
});

export function mapWmoCode(
  code: number,
  lang: 'tr' | 'en' = 'tr'
): { condition: WeatherCondition; description: string; icon: string } {
  if (code === 0) {
    return {
      condition: 'clear',
      description: lang === 'tr' ? 'Açık ve güneşli' : 'Clear sky',
      icon: '01d',
    };
  }
  if (code === 1 || code === 2) {
    return {
      condition: 'clouds',
      description: lang === 'tr' ? 'Parçalı bulutlu' : 'Partly cloudy',
      icon: '02d',
    };
  }
  if (code === 3) {
    return {
      condition: 'clouds',
      description: lang === 'tr' ? 'Çok bulutlu' : 'Overcast',
      icon: '04d',
    };
  }
  if (code === 45 || code === 48) {
    return {
      condition: 'fog',
      description: lang === 'tr' ? 'Sisli' : 'Foggy',
      icon: '50d',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      condition: 'drizzle',
      description: lang === 'tr' ? 'Çiseleyen yağmur' : 'Drizzle',
      icon: '09d',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      condition: 'rain',
      description: lang === 'tr' ? 'Yağmurlu' : 'Rainy',
      icon: '10d',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      condition: 'snow',
      description: lang === 'tr' ? 'Kar yağışlı' : 'Snowy',
      icon: '13d',
    };
  }
  if (code >= 95) {
    return {
      condition: 'thunderstorm',
      description: lang === 'tr' ? 'Gök gürültülü sağanak' : 'Thunderstorm',
      icon: '11d',
    };
  }
  return {
    condition: 'clouds',
    description: lang === 'tr' ? 'Bulutlu' : 'Cloudy',
    icon: '03d',
  };
}

function mapAqiLevel(usAqi: number): 1 | 2 | 3 | 4 | 5 {
  if (usAqi <= 50) return 1;
  if (usAqi <= 100) return 2;
  if (usAqi <= 150) return 3;
  if (usAqi <= 200) return 4;
  return 5;
}

export async function fetchOpenMeteoCurrentAndForecast(
  coords: Coordinates,
  lang: 'tr' | 'en' = 'tr'
): Promise<{
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}> {
  const weatherUrl =
    `${OPENMETEO_FORECAST_URL}?latitude=${coords.lat}&longitude=${coords.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,precipitation,dew_point_2m,visibility` +
    `&hourly=temperature_2m,weather_code,precipitation_probability` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
    `&timezone=auto&forecast_days=7`;

  const aqiUrl = `${OPENMETEO_AQI_URL}?latitude=${coords.lat}&longitude=${coords.lon}&current=us_aqi,european_aqi`;

  const [weatherRes, aqiRes] = await Promise.all([
    fetch(weatherUrl, { next: { revalidate: 300 } }),
    fetch(aqiUrl, { next: { revalidate: 600 } }).catch(() => null),
  ]);

  if (!weatherRes.ok) {
    throw new Error(`OPENMETEO_ERROR_${weatherRes.status}`);
  }

  const parsed = OpenMeteoWeatherSchema.parse(await weatherRes.json());

  let usAqi = 32;
  let aqiLevel: 1 | 2 | 3 | 4 | 5 = 1;
  if (aqiRes && aqiRes.ok) {
    try {
      const aqiParsed = OpenMeteoAqiSchema.parse(await aqiRes.json());
      const rawAqi = aqiParsed.current.us_aqi ?? aqiParsed.current.european_aqi;
      if (typeof rawAqi === 'number') {
        usAqi = Math.round(rawAqi);
        aqiLevel = mapAqiLevel(usAqi);
      }
    } catch {
      // AQI ikincil veri
    }
  }

  const wmo = mapWmoCode(parsed.current.weather_code, lang);
  const sunriseMs = Date.parse(parsed.daily.sunrise[0] ?? '') || Date.now();
  const sunsetMs = Date.parse(parsed.daily.sunset[0] ?? '') || Date.now();
  const uvMax = parsed.daily.uv_index_max?.[0] ?? undefined;

  const current: CurrentWeather = {
    temp: Math.round(parsed.current.temperature_2m),
    feelsLike: Math.round(parsed.current.apparent_temperature),
    condition: wmo.condition,
    description: wmo.description,
    icon: wmo.icon,
    humidity: Math.round(parsed.current.relative_humidity_2m),
    windSpeed: Math.round(parsed.current.wind_speed_10m),
    windDeg: Math.round(parsed.current.wind_direction_10m),
    pressure: Math.round(parsed.current.surface_pressure),
    visibility: Math.round(parsed.current.visibility),
    uvIndex: typeof uvMax === 'number' ? Math.round(uvMax) : undefined,
    dewPoint:
      typeof parsed.current.dew_point_2m === 'number'
        ? Math.round(parsed.current.dew_point_2m)
        : undefined,
    cloudCover:
      typeof parsed.current.cloud_cover === 'number'
        ? Math.round(parsed.current.cloud_cover)
        : undefined,
    windGusts:
      typeof parsed.current.wind_gusts_10m === 'number'
        ? Math.round(parsed.current.wind_gusts_10m)
        : undefined,
    precipitation:
      typeof parsed.current.precipitation === 'number'
        ? Number(parsed.current.precipitation.toFixed(1))
        : undefined,
    sunrise: sunriseMs,
    sunset: sunsetMs,
    aqi: usAqi,
    aqiLevel,
    updatedAt: Date.now(),
    isMock: false,
  };

  // Şu andan itibaren sonraki 24 saat (3 saatlik adımlarla 8 kart)
  const nowMs = Date.now();
  const futureHourlyIndices: number[] = [];
  for (let i = 0; i < parsed.hourly.time.length; i++) {
    const t = Date.parse(parsed.hourly.time[i]);
    if (t >= nowMs - 3600 * 1000) {
      futureHourlyIndices.push(i);
    }
  }

  const hourly: HourlyForecast[] = futureHourlyIndices
    .filter((_, idx) => idx % 3 === 0)
    .slice(0, 8)
    .map((i) => {
      const hw = mapWmoCode(parsed.hourly.weather_code[i], lang);
      return {
        time: Date.parse(parsed.hourly.time[i]),
        temp: Math.round(parsed.hourly.temperature_2m[i]),
        condition: hw.condition,
        description: hw.description,
        icon: hw.icon,
        pop: Math.round(parsed.hourly.precipitation_probability?.[i] ?? 0),
      };
    });

  const daily: DailyForecast[] = parsed.daily.time.slice(0, 7).map((d, i) => {
    const dw = mapWmoCode(parsed.daily.weather_code[i], lang);
    return {
      date: Date.parse(d),
      tempMin: Math.round(parsed.daily.temperature_2m_min[i]),
      tempMax: Math.round(parsed.daily.temperature_2m_max[i]),
      condition: dw.condition,
      description: dw.description,
      icon: dw.icon,
      pop: Math.round(parsed.daily.precipitation_probability_max?.[i] ?? 0),
    };
  });

  return { current, hourly, daily };
}

export async function searchCitiesOpenMeteo(
  query: string,
  lang: 'tr' | 'en' = 'tr'
): Promise<CityResult[]> {
  const url = `${OPENMETEO_GEOCODE_URL}?name=${encodeURIComponent(
    query.trim()
  )}&count=5&language=${lang}&format=json`;
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) return [];

  const parsed = OpenMeteoGeocodeSchema.parse(await res.json());
  return (parsed.results ?? []).map((item) => ({
    name: item.name,
    localName: item.name,
    country: item.country_code,
    state: item.admin1,
    coordinates: { lat: item.latitude, lon: item.longitude },
  }));
}

export async function reverseGeocodeNominatim(
  coords: Coordinates,
  lang: 'tr' | 'en' = 'tr'
): Promise<CityResult | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lon}&accept-language=${lang}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'WeatherWise/1.0' },
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    address?: {
      city?: string;
      town?: string;
      province?: string;
      state?: string;
      country_code?: string;
    };
  };

  const name =
    data.address?.city ||
    data.address?.town ||
    data.address?.province ||
    data.address?.state;
  if (!name) return null;

  return {
    name,
    localName: name,
    country: (data.address?.country_code ?? '').toUpperCase(),
    state: data.address?.state,
    coordinates: coords,
  };
}
