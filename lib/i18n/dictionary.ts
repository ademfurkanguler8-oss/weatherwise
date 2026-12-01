import type { ActivityCategory, Locale, WeatherMapLayer } from '@/types';

export const DICTIONARY: Record<
  Locale,
  {
    appName: string;
    tagline: string;
    searchPlaceholder: string;
    useMyLocation: string;
    locating: string;
    locationDenied: string;
    refresh: string;
    updatedAt: string;
    feelsLike: string;
    humidity: string;
    wind: string;
    pressure: string;
    visibility: string;
    uvIndex: string;
    sunrise: string;
    sunset: string;
    airQuality: string;
    hourlyForecast: string;
    dailyForecast: string;
    precipProb: string;
    mapTitle: string;
    searchThisArea: string;
    directions: string;
    activitiesTitle: string;
    favoritesTab: string;
    allTab: string;
    indoor: string;
    outdoor: string;
    all: string;
    suitability: string;
    score: string;
    distance: string;
    name: string;
    sortBy: string;
    maxDistance: string;
    category: string;
    minutes: string;
    noActivities: string;
    expandSearch: string;
    weatherError: string;
    retry: string;
    mockBanner: string;
    offlineBanner: string;
    categories: Record<ActivityCategory | 'all', string>;
    layers: Record<WeatherMapLayer, string>;
    layerOff: string;
    themes: { light: string; dark: string; system: string };
  }
> = {
  tr: {
    appName: 'WeatherWise',
    tagline: 'Hava Durumu & Akıllı Aktivite Rehberi',
    searchPlaceholder: 'Şehir ara (örn. İstanbul, Ankara, İzmir)...',
    useMyLocation: 'Konumumu Kullan',
    locating: 'Konum alınıyor...',
    locationDenied: 'Konum izni verilmedi, varsayılan şehir gösteriliyor.',
    refresh: 'Yenile',
    updatedAt: 'Son güncelleme',
    feelsLike: 'Hissedilen',
    humidity: 'Nem',
    wind: 'Rüzgâr',
    pressure: 'Basınç',
    visibility: 'Görüş',
    uvIndex: 'UV İndeksi',
    sunrise: 'Gün Doğumu',
    sunset: 'Gün Batımı',
    airQuality: 'Hava Kalitesi',
    hourlyForecast: '24 Saatlik Tahmin',
    dailyForecast: '7 Günlük Tahmin',
    precipProb: 'Yağış',
    mapTitle: 'Canlı Hava & Keşif Haritası',
    searchThisArea: 'Bu bölgede ara',
    directions: 'Yol Tarifi',
    activitiesTitle: 'Akıllı Aktivite Önerileri',
    favoritesTab: 'Favoriler',
    allTab: 'Öneriler',
    indoor: 'İç Mekân',
    outdoor: 'Dış Mekân',
    all: 'Tümü',
    suitability: 'Uygunluk',
    score: 'Puan',
    distance: 'Mesafe',
    name: 'İsim',
    sortBy: 'Sırala',
    maxDistance: 'Mesafe',
    category: 'Kategori',
    minutes: 'dk',
    noActivities: 'Bu bölgede ve filtrelerde aktivite bulunamadı.',
    expandSearch: 'Aramayı Genişlet (5 km)',
    weatherError: 'Hava verisi alınamadı.',
    retry: 'Tekrar Dene',
    mockBanner: 'Demo Modu (OPENWEATHER_API_KEY tanımlı değil — örnek veriler)',
    offlineBanner: 'Çevrimdışı mod: Önbellekteki son veriler gösteriliyor.',
    categories: {
      all: 'Tümü',
      outdoor: 'Açık Hava',
      indoor: 'İç Mekân',
      water: 'Su & Plaj',
      sport: 'Spor',
      culture: 'Kültür & Sanat',
      food: 'Yeme & İçme',
      nature: 'Doğa & Park',
    },
    layers: {
      temp_new: 'Sıcaklık',
      precipitation_new: 'Yağış',
      wind_new: 'Rüzgâr',
      clouds_new: 'Bulut',
      pressure_new: 'Basınç',
    },
    layerOff: 'Katman Kapalı',
    themes: { light: 'Açık', dark: 'Koyu', system: 'Sistem' },
  },
  en: {
    appName: 'WeatherWise',
    tagline: 'Weather & Smart Activity Guide',
    searchPlaceholder: 'Search city (e.g. Istanbul, London, Berlin)...',
    useMyLocation: 'Use My Location',
    locating: 'Locating...',
    locationDenied: 'Location permission denied, showing default city.',
    refresh: 'Refresh',
    updatedAt: 'Updated',
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    pressure: 'Pressure',
    visibility: 'Visibility',
    uvIndex: 'UV Index',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    airQuality: 'Air Quality',
    hourlyForecast: '24-Hour Forecast',
    dailyForecast: '7-Day Forecast',
    precipProb: 'Precip',
    mapTitle: 'Live Weather & Explorer Map',
    searchThisArea: 'Search this area',
    directions: 'Directions',
    activitiesTitle: 'Smart Activity Suggestions',
    favoritesTab: 'Favorites',
    allTab: 'Suggestions',
    indoor: 'Indoor',
    outdoor: 'Outdoor',
    all: 'All',
    suitability: 'Suitability',
    score: 'Score',
    distance: 'Distance',
    name: 'Name',
    sortBy: 'Sort',
    maxDistance: 'Distance',
    category: 'Category',
    minutes: 'min',
    noActivities: 'No activities found for this area and filters.',
    expandSearch: 'Expand Search (5 km)',
    weatherError: 'Could not load weather data.',
    retry: 'Retry',
    mockBanner: 'Demo Mode (OPENWEATHER_API_KEY not set — sample data)',
    offlineBanner: 'Offline mode: showing cached data.',
    categories: {
      all: 'All',
      outdoor: 'Outdoor',
      indoor: 'Indoor',
      water: 'Water & Beach',
      sport: 'Sport',
      culture: 'Culture & Arts',
      food: 'Food & Cafe',
      nature: 'Nature & Park',
    },
    layers: {
      temp_new: 'Temperature',
      precipitation_new: 'Precipitation',
      wind_new: 'Wind',
      clouds_new: 'Clouds',
      pressure_new: 'Pressure',
    },
    layerOff: 'Layer Off',
    themes: { light: 'Light', dark: 'Dark', system: 'System' },
  },
};
