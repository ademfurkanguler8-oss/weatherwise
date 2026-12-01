import type {
  ActivityFilterState,
  ActivitySuggestion,
  CurrentWeather,
  Locale,
  POI,
} from '@/types';
import { suitabilityMatrix } from './suitabilityMatrix';

export interface RecommendationOptions {
  weather: CurrentWeather;
  pois: POI[];
  favoriteCategories?: string[];
  hourOfDay?: number;
  locale?: Locale;
}

const DURATION_BY_SUBCATEGORY: Record<string, number> = {
  park: 60,
  museum: 90,
  cafe: 45,
  restaurant: 75,
  cinema: 130,
  library: 90,
  beach: 120,
  hiking_trail: 120,
  viewpoint: 30,
  playground: 45,
  shopping_mall: 90,
  gym: 60,
  swimming_pool: 75,
};

function computeDistanceScore(distanceMeters: number): number {
  if (distanceMeters <= 500) return 100;
  if (distanceMeters >= 5000) return 20;
  // 500m -> 100, 5000m -> 20 lineer interpolasyon
  return Math.round(100 - ((distanceMeters - 500) / 4500) * 80);
}

function computeAqiScore(weather: CurrentWeather, indoor: boolean): number {
  const aqi = weather.aqi ?? 35;
  if (indoor) {
    // Hava kirliliği yüksekse iç mekân daha avantajlı
    return aqi > 100 ? 100 : 75;
  }
  if (aqi <= 50) return 100;
  if (aqi <= 100) return 75;
  if (aqi <= 150) return 40;
  return 10;
}

function computeTimeOfDayScore(poi: POI, hour: number): number {
  if (hour >= 6 && hour < 11) {
    if (poi.subcategory === 'cafe' || poi.subcategory === 'park') return 100;
    if (poi.subcategory === 'cinema') return 40;
  } else if (hour >= 11 && hour < 17) {
    if (
      poi.subcategory === 'museum' ||
      poi.subcategory === 'hiking_trail' ||
      poi.subcategory === 'beach'
    ) {
      return 95;
    }
  } else if (hour >= 17 && hour <= 23) {
    if (
      poi.subcategory === 'restaurant' ||
      poi.subcategory === 'cinema' ||
      poi.subcategory === 'viewpoint'
    ) {
      return 95;
    }
    if (poi.subcategory === 'playground') return 35;
  }
  return 70;
}

function buildReason(
  poi: POI,
  weather: CurrentWeather,
  suitability: number,
  locale: Locale
): string {
  if (locale === 'en') {
    if (weather.condition === 'clear' && !poi.indoor) {
      return `Sunny weather (${Math.round(weather.temp)}°C) makes this outdoor spot ideal.`;
    }
    if ((weather.condition === 'rain' || weather.condition === 'drizzle') && poi.indoor) {
      return 'Great sheltered indoor choice while it is raining.';
    }
    if (weather.condition === 'snow' && weather.temp < 0 && poi.subcategory === 'hiking_trail') {
      return 'Crisp snowy conditions — great for a winter trail.';
    }
    if (suitability >= 80) {
      return 'Well suited to current weather conditions.';
    }
    return 'Nearby option matching current conditions.';
  }

  if (weather.condition === 'clear' && !poi.indoor) {
    return `Hava güneşli (${Math.round(weather.temp)}°C), açık hava için ideal.`;
  }
  if ((weather.condition === 'rain' || weather.condition === 'drizzle') && poi.indoor) {
    return 'Yağmurlu havada keyifli bir iç mekân seçeneği.';
  }
  if (weather.condition === 'thunderstorm' && poi.indoor) {
    return 'Fırtınalı havada güvenli ve konforlu iç mekân.';
  }
  if (weather.condition === 'snow' && weather.temp < 0 && poi.subcategory === 'hiking_trail') {
    return 'Karlı ve soğuk havada kış yürüyüşü/parkur için uygun.';
  }
  if (suitability >= 80) {
    return 'Mevcut hava koşullarına oldukça uygun.';
  }
  return 'Yakın çevrende değerlendirebileceğin bir seçenek.';
}

/**
 * Hava koşulları, mesafe, AQI, kullanıcı tercihi ve günün saatine göre POI'leri puanlar.
 */
export function generateActivitySuggestions({
  weather,
  pois,
  favoriteCategories = [],
  hourOfDay = new Date().getHours(),
  locale = 'tr',
}: RecommendationOptions): ActivitySuggestion[] {
  const aqiValue = weather.aqi ?? 35;
  const uv = weather.uvIndex ?? 0;

  const suggestions: ActivitySuggestion[] = [];

  for (const poi of pois) {
    // Kural 1: Fırtına varsa dış mekân aktiviteleri tamamen gizlenir
    if (weather.condition === 'thunderstorm' && !poi.indoor) {
      continue;
    }

    // Kural 2: Yağmur + AQI > 100 -> sadece iç mekân
    if (
      (weather.condition === 'rain' || weather.condition === 'drizzle') &&
      aqiValue > 100 &&
      !poi.indoor
    ) {
      continue;
    }

    // Kural 3: Kar + sıcaklık < 0 -> plaj gizlenir
    if (weather.condition === 'snow' && weather.temp < 0 && poi.subcategory === 'beach') {
      continue;
    }

    let weatherSuitability =
      suitabilityMatrix[poi.category]?.[weather.condition] ?? 60;

    // Kural 3 devamı: Kar + sıcaklık < 0 -> yürüyüş parkuru / kış sporu öne çıkar
    if (
      weather.condition === 'snow' &&
      weather.temp < 0 &&
      (poi.subcategory === 'hiking_trail' || poi.subcategory === 'viewpoint')
    ) {
      weatherSuitability = Math.min(100, weatherSuitability + 35);
    }

    // Kural 5: Rüzgâr > 40 km/h -> açık hava sporları cezalandırılır
    if (weather.windSpeed > 40 && !poi.indoor && poi.category === 'sport') {
      weatherSuitability = Math.max(0, weatherSuitability - 40);
    }

    // Kural 4: UV > 8 -> gölgeli/iç mekân aktiviteleri öne çıkar ve güneş kremi uyarısı eklenir
    let warning: string | undefined;
    if (uv > 8 && !poi.indoor) {
      warning =
        locale === 'tr'
          ? 'Yüksek UV indeksi (>8): Güneş kremi sürmeyi unutma.'
          : 'High UV index (>8): Remember to wear sunscreen.';
      weatherSuitability = Math.max(20, weatherSuitability - 10);
    } else if (uv > 8 && poi.indoor) {
      weatherSuitability = Math.min(100, weatherSuitability + 15);
    }

    const distanceScore = computeDistanceScore(poi.distance);
    const aqiScore = computeAqiScore(weather, poi.indoor);
    const userPreferenceScore = favoriteCategories.includes(poi.category) ? 100 : 50;
    const timeOfDayScore = computeTimeOfDayScore(poi, hourOfDay);

    const rawScore =
      0.5 * weatherSuitability +
      0.2 * distanceScore +
      0.15 * aqiScore +
      0.1 * userPreferenceScore +
      0.05 * timeOfDayScore;

    const score = Math.max(0, Math.min(100, Math.round(rawScore)));

    suggestions.push({
      poi,
      score,
      weatherSuitability,
      reason: buildReason(poi, weather, weatherSuitability, locale),
      warning,
      estimatedDuration: DURATION_BY_SUBCATEGORY[poi.subcategory] ?? 60,
    });
  }

  return suggestions.sort((a, b) => b.score - a.score);
}

export function filterAndSortSuggestions(
  suggestions: ActivitySuggestion[],
  filters: ActivityFilterState,
  favoriteIds: string[]
): ActivitySuggestion[] {
  const filtered = suggestions.filter((item) => {
    if (filters.category !== 'all' && item.poi.category !== filters.category) {
      return false;
    }
    if (item.poi.distance > filters.maxDistance) {
      return false;
    }
    if (filters.indoorFilter === 'indoor' && !item.poi.indoor) {
      return false;
    }
    if (filters.indoorFilter === 'outdoor' && item.poi.indoor) {
      return false;
    }
    if (filters.onlyFavorites && !favoriteIds.includes(item.poi.id)) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (filters.sortBy === 'distance') {
      return a.poi.distance - b.poi.distance;
    }
    if (filters.sortBy === 'name') {
      return a.poi.name.localeCompare(b.poi.name, 'tr');
    }
    return b.score - a.score;
  });
}
