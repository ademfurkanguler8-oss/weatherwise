import type {
  CityResult,
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  POI,
  WeatherCondition,
} from '@/types';
import { calculateDistance } from '@/lib/utils/distance';

export const DEFAULT_CITY: CityResult = {
  name: 'İstanbul',
  localName: 'İstanbul',
  country: 'TR',
  state: 'İstanbul',
  coordinates: { lat: 41.0082, lon: 28.9784 },
};

export const MOCK_CITIES: CityResult[] = [
  DEFAULT_CITY,
  {
    name: 'Ankara',
    localName: 'Ankara',
    country: 'TR',
    state: 'Ankara',
    coordinates: { lat: 39.9334, lon: 32.8597 },
  },
  {
    name: 'İzmir',
    localName: 'İzmir',
    country: 'TR',
    state: 'İzmir',
    coordinates: { lat: 38.4237, lon: 27.1428 },
  },
  {
    name: 'Antalya',
    localName: 'Antalya',
    country: 'TR',
    state: 'Antalya',
    coordinates: { lat: 36.8969, lon: 30.7133 },
  },
  {
    name: 'London',
    localName: 'London',
    country: 'GB',
    state: 'England',
    coordinates: { lat: 51.5074, lon: -0.1278 },
  },
  {
    name: 'Paris',
    localName: 'Paris',
    country: 'FR',
    state: 'Île-de-France',
    coordinates: { lat: 48.8566, lon: 2.3522 },
  },
  {
    name: 'Berlin',
    localName: 'Berlin',
    country: 'DE',
    state: 'Berlin',
    coordinates: { lat: 52.52, lon: 13.405 },
  },
];

export function getMockCurrentWeather(
  coords: Coordinates,
  cityName?: string
): CurrentWeather {
  const now = Date.now();
  // Koordinata göre deterministik ama gerçekçi değerler üret
  const seed = Math.abs(Math.sin(coords.lat * 12.9898 + coords.lon * 78.233));
  const conditions: WeatherCondition[] = [
    'clear',
    'clouds',
    'rain',
    'clear',
    'drizzle',
  ];
  const condition = conditions[Math.floor(seed * conditions.length) % conditions.length];

  const descriptions: Record<WeatherCondition, string> = {
    clear: 'Açık ve güneşli',
    clouds: 'Parçalı bulutlu',
    rain: 'Hafif yağmurlu',
    drizzle: 'Çiseleyen yağmur',
    thunderstorm: 'Gök gürültülü sağanak',
    snow: 'Kar yağışlı',
    mist: 'Puslu',
    fog: 'Sisli',
  };

  const icons: Record<WeatherCondition, string> = {
    clear: '01d',
    clouds: '02d',
    rain: '10d',
    drizzle: '09d',
    thunderstorm: '11d',
    snow: '13d',
    mist: '50d',
    fog: '50d',
  };

  const baseTemp = Math.round(14 + seed * 12);

  return {
    temp: baseTemp,
    feelsLike: baseTemp - 1,
    condition,
    description: descriptions[condition],
    icon: icons[condition],
    humidity: Math.round(48 + seed * 32),
    windSpeed: Math.round(10 + seed * 18),
    windDeg: Math.round(seed * 360),
    pressure: Math.round(1010 + seed * 12),
    visibility: 10000,
    uvIndex: condition === 'clear' ? 6 : 3,
    sunrise: now - 4 * 3600 * 1000,
    sunset: now + 6 * 3600 * 1000,
    aqi: 34,
    aqiLevel: 1,
    updatedAt: now,
    cityName: cityName ?? 'İstanbul',
    isMock: true,
  };
}

export function getMockForecast(coords: Coordinates): {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
} {
  const now = Date.now();
  const seed = Math.abs(Math.cos(coords.lat * 4.2 + coords.lon * 7.1));
  const baseTemp = Math.round(14 + seed * 10);

  const hourly: HourlyForecast[] = Array.from({ length: 8 }, (_, idx) => {
    const time = now + idx * 3 * 3600 * 1000;
    const wave = Math.round(Math.sin((idx / 8) * Math.PI) * 5);
    const cond: WeatherCondition =
      idx === 4 || idx === 5 ? 'clouds' : 'clear';
    return {
      time,
      temp: baseTemp + wave,
      condition: cond,
      description: cond === 'clear' ? 'Açık' : 'Parçalı bulutlu',
      icon: cond === 'clear' ? '01d' : '02d',
      pop: cond === 'clouds' ? 25 : 5,
    };
  });

  const dayConditions: WeatherCondition[] = [
    'clear',
    'clouds',
    'rain',
    'clear',
    'clear',
    'drizzle',
    'clouds',
  ];

  const daily: DailyForecast[] = Array.from({ length: 7 }, (_, idx) => {
    const date = now + idx * 24 * 3600 * 1000;
    const cond = dayConditions[idx % dayConditions.length];
    return {
      date,
      tempMin: baseTemp - 4 + (idx % 3),
      tempMax: baseTemp + 5 + ((idx + 1) % 3),
      condition: cond,
      description:
        cond === 'clear'
          ? 'Güneşli'
          : cond === 'rain'
            ? 'Yağmurlu'
            : cond === 'drizzle'
              ? 'Hafif yağış'
              : 'Bulutlu',
      icon: cond === 'clear' ? '01d' : cond === 'rain' ? '10d' : '02d',
      pop: cond === 'rain' ? 75 : cond === 'drizzle' ? 45 : 10,
    };
  });

  return { hourly, daily };
}

export function getMockPOIs(center: Coordinates): POI[] {
  const templates: Array<{
    name: string;
    category: POI['category'];
    subcategory: string;
    indoor: boolean;
    dLat: number;
    dLon: number;
  }> = [
    {
      name: 'Gülhane Şehir Parkı',
      category: 'nature',
      subcategory: 'park',
      indoor: false,
      dLat: 0.0042,
      dLon: 0.0051,
    },
    {
      name: 'Modern Sanat Müzesi',
      category: 'culture',
      subcategory: 'museum',
      indoor: true,
      dLat: -0.0035,
      dLon: 0.0062,
    },
    {
      name: 'Boğaz Kahve Evi',
      category: 'food',
      subcategory: 'cafe',
      indoor: true,
      dLat: 0.0021,
      dLon: -0.0032,
    },
    {
      name: 'Sahil Yürüyüş Parkuru',
      category: 'outdoor',
      subcategory: 'hiking_trail',
      indoor: false,
      dLat: -0.0064,
      dLon: -0.0045,
    },
    {
      name: 'Merkez Halk Kütüphanesi',
      category: 'indoor',
      subcategory: 'library',
      indoor: true,
      dLat: 0.0055,
      dLon: -0.0018,
    },
    {
      name: 'Atlas Sinema Salonu',
      category: 'indoor',
      subcategory: 'cinema',
      indoor: true,
      dLat: -0.0019,
      dLon: 0.0029,
    },
    {
      name: 'Olimpik Spor & Fitness Merkezi',
      category: 'sport',
      subcategory: 'gym',
      indoor: true,
      dLat: 0.0072,
      dLon: 0.0012,
    },
    {
      name: 'Seyir Terası & Manzara Noktası',
      category: 'nature',
      subcategory: 'viewpoint',
      indoor: false,
      dLat: -0.0081,
      dLon: 0.0074,
    },
    {
      name: 'Marmara Plaj Kulübü',
      category: 'water',
      subcategory: 'beach',
      indoor: false,
      dLat: -0.011,
      dLon: -0.006,
    },
    {
      name: 'Zeytinlik Bistro & Restoran',
      category: 'food',
      subcategory: 'restaurant',
      indoor: true,
      dLat: 0.0014,
      dLon: 0.0048,
    },
  ];

  return templates.map((t, index) => {
    const coordinates = {
      lat: Number((center.lat + t.dLat).toFixed(6)),
      lon: Number((center.lon + t.dLon).toFixed(6)),
    };
    return {
      id: `mock-poi-${index + 1}`,
      name: t.name,
      category: t.category,
      subcategory: t.subcategory,
      coordinates,
      distance: calculateDistance(center, coordinates),
      indoor: t.indoor,
    };
  });
}
