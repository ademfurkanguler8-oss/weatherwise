'use client';

import { useEffect, useState } from 'react';
import { Info, WifiOff } from 'lucide-react';
import type { WeatherCondition } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { usePreferencesStore } from '@/lib/store/preferences';
import { useGeolocation } from '@/lib/hooks/useGeolocation';
import { useCurrentWeather, useForecast } from '@/lib/hooks/useWeather';
import { usePOIs } from '@/lib/hooks/usePOIs';
import { Header } from '@/components/layout/Header';
import { FavoriteCitiesBar } from '@/components/layout/FavoriteCitiesBar';
import { CurrentWeatherCard } from '@/components/weather/CurrentWeatherCard';
import { SmartDailyAdviceCard } from '@/components/weather/SmartDailyAdviceCard';
import { HourlyForecast } from '@/components/weather/HourlyForecast';
import { DailyForecast } from '@/components/weather/DailyForecast';
import { AtmosphereAstronomyPanel } from '@/components/weather/AtmosphereAstronomyPanel';
import { WeatherMap } from '@/components/map/WeatherMap';
import { WeatherBackdrop } from '@/components/weather/WeatherBackdrop';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { cn } from '@/lib/utils/cn';

function getWeatherGradient(condition?: WeatherCondition): string {
  switch (condition) {
    case 'clear':
      return 'from-amber-100/80 via-sky-100/70 to-orange-50/70 dark:from-slate-950 dark:via-sky-950/60 dark:to-slate-900';
    case 'rain':
    case 'drizzle':
    case 'thunderstorm':
      return 'from-slate-200 via-sky-100 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60';
    case 'snow':
      return 'from-sky-50 via-white to-cyan-100/70 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950/50';
    default:
      return 'from-slate-100 via-sky-50 to-slate-200/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900';
  }
}

export default function HomePage() {
  const {
    locale,
    unit,
    visualStyle,
    glassTint,
    layoutMode,
    cityName,
    coordinates,
    activeLayer,
    setLocation,
    setActiveLayer,
  } = usePreferencesStore();

  const { requestLocation, isLocating, error: geoError } = useGeolocation();

  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const weatherQuery = useCurrentWeather(coordinates, locale);
  const forecastQuery = useForecast(coordinates, locale);
  const poisQuery = usePOIs(coordinates, 3000, 40);

  const t = DICTIONARY[locale];

  const gradientClass = getWeatherGradient(weatherQuery.data?.condition);

  return (
    <div
      data-visual-style={visualStyle}
      data-glass-tint={glassTint}
      className={cn(
        'relative min-h-screen bg-gradient-to-br transition-colors duration-500',
        gradientClass
      )}
    >
      <WeatherBackdrop condition={weatherQuery.data?.condition} />
      <div className="relative z-10">
        <Header
          locale={locale}
          onSelectCity={(city) =>
            setLocation(city.localName || city.name, city.coordinates)
          }
          onUseMyLocation={requestLocation}
          isLocating={isLocating}
        />

        <main
          className={cn(
            'mx-auto w-full space-y-4 py-5 transition-all duration-300',
            layoutMode === 'web'
              ? 'max-w-[1920px] px-4 lg:px-6'
              : 'max-w-[460px] px-3'
          )}
        >
        <FavoriteCitiesBar />
        {(weatherQuery.data?.isMock || geoError || isOffline) && (
          <div className="flex flex-wrap gap-2">
            {isOffline && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-200">
                <WifiOff className="h-3.5 w-3.5" />
                {t.offlineBanner}
              </div>
            )}
            {weatherQuery.data?.isMock && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-800 dark:text-sky-200">
                <Info className="h-3.5 w-3.5" />
                {t.mockBanner}
              </div>
            )}
            {geoError && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-800 dark:text-rose-200">
                {geoError}
              </div>
            )}
          </div>
        )}

        {/* Satır 1: Anlık Hava (Sol 5) + Harita (Sağ 7) */}
        <div
          className={cn(
            'grid grid-cols-1 gap-5',
            layoutMode === 'web' && 'lg:grid-cols-12'
          )}
        >
          <div className="lg:col-span-5">
            <ErrorBoundary fallbackTitle={t.weatherError} retryLabel={t.retry}>
              <CurrentWeatherCard
                weather={weatherQuery.data}
                cityName={cityName}
                unit={unit}
                locale={locale}
                isLoading={weatherQuery.isLoading}
                isError={weatherQuery.isError}
                onRefresh={() => {
                  weatherQuery.refetch();
                  forecastQuery.refetch();
                }}
              />
            </ErrorBoundary>
          </div>

          <div className="lg:col-span-7">
            <ErrorBoundary fallbackTitle={t.mapTitle} retryLabel={t.retry}>
              <WeatherMap
                center={coordinates}
                pois={poisQuery.data?.pois ?? []}
                activeLayer={activeLayer}
                onSelectLayer={setActiveLayer}
                locale={locale}
                onSearchArea={(coords) =>
                  setLocation(
                    locale === 'tr' ? 'Harita Bölgesi' : 'Map Area',
                    coords
                  )
                }
              />
            </ErrorBoundary>
          </div>
        </div>

        {/* Satır 2: Akıllı Günlük Asistan (Sol 5) + Atmosfer & Astronomi (Sağ 7) */}
        <div
          className={cn(
            'grid grid-cols-1 gap-5',
            layoutMode === 'web' && 'lg:grid-cols-12'
          )}
        >
          <div className="lg:col-span-5">
            <SmartDailyAdviceCard
              weather={weatherQuery.data}
              hourly={forecastQuery.data?.hourly}
              unit={unit}
              locale={locale}
            />
          </div>

          <div className="lg:col-span-7">
            <ErrorBoundary fallbackTitle={t.weatherError} retryLabel={t.retry}>
              <AtmosphereAstronomyPanel
                weather={weatherQuery.data}
                unit={unit}
                locale={locale}
                isLoading={weatherQuery.isLoading}
              />
            </ErrorBoundary>
          </div>
        </div>

        {/* Satır 3: Saatlik Tahmin (Sol 6) + 7 Günlük Tahmin (Sağ 6) */}
        <div
          className={cn(
            'grid grid-cols-1 gap-5',
            layoutMode === 'web' && 'lg:grid-cols-12'
          )}
        >
          <div className="lg:col-span-6">
            <ErrorBoundary fallbackTitle={t.weatherError} retryLabel={t.retry}>
              <HourlyForecast
                hourly={forecastQuery.data?.hourly}
                unit={unit}
                locale={locale}
                isLoading={forecastQuery.isLoading}
              />
            </ErrorBoundary>
          </div>

          <div className="lg:col-span-6">
            <ErrorBoundary fallbackTitle={t.weatherError} retryLabel={t.retry}>
              <DailyForecast
                daily={forecastQuery.data?.daily}
                unit={unit}
                locale={locale}
                isLoading={forecastQuery.isLoading}
              />
            </ErrorBoundary>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
