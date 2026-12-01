'use client';

import { Star, MapPin } from 'lucide-react';
import { usePreferencesStore } from '@/lib/store/preferences';
import { cn } from '@/lib/utils/cn';

export function FavoriteCitiesBar() {
  const {
    cityName,
    coordinates,
    favoriteCities,
    locale,
    setLocation,
    toggleFavoriteCity,
  } = usePreferencesStore();

  const isTr = locale === 'tr';
  const isCurrentFavorite = favoriteCities.some(
    (c) => c.name.toLowerCase() === cityName.toLowerCase()
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => toggleFavoriteCity({ name: cityName, coordinates })}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md transition',
          isCurrentFavorite
            ? 'border-amber-400/50 bg-amber-400/20 text-amber-700 dark:text-amber-200'
            : 'border-slate-300/60 bg-white/60 text-slate-700 hover:bg-white/80 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20'
        )}
        title={isTr ? 'Mevcut şehri favorilere ekle/çıkar' : 'Toggle favorite city'}
      >
        <Star
          className={cn('h-3.5 w-3.5', isCurrentFavorite && 'fill-amber-400 text-amber-400')}
        />
        <span>{isCurrentFavorite ? (isTr ? 'Favoride' : 'Saved') : (isTr ? 'Şehri Kaydet' : 'Save City')}</span>
      </button>

      <div className="h-4 w-px bg-slate-300/50 dark:bg-white/15" />

      {favoriteCities.map((city) => {
        const isActive = city.name.toLowerCase() === cityName.toLowerCase();
        return (
          <button
            key={city.name}
            type="button"
            onClick={() => setLocation(city.name, city.coordinates)}
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md transition',
              isActive
                ? 'border-sky-400/60 bg-sky-500/25 text-sky-900 shadow-sm dark:text-white'
                : 'border-slate-300/50 bg-white/50 text-slate-700 hover:bg-white/75 dark:border-white/15 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/15'
            )}
          >
            <MapPin className="h-3 w-3 opacity-70" />
            <span>{city.name}</span>
          </button>
        );
      })}
    </div>
  );
}
