'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Coordinates,
  Locale,
  TempUnit,
  ThemeMode,
  WeatherMapLayer,
} from '@/types';
import { DEFAULT_CITY } from '@/lib/api/mockData';

export type VisualStyle = 'classic' | 'liquid-glass';
export type GlassTint = 'blue' | 'pink' | 'amber' | 'purple' | 'emerald';
export type LayoutMode = 'web' | 'mobile';

export interface FavoriteCity {
  name: string;
  coordinates: Coordinates;
}

interface PreferencesState {
  theme: ThemeMode;
  visualStyle: VisualStyle;
  glassTint: GlassTint;
  layoutMode: LayoutMode;
  favoriteCities: FavoriteCity[];
  unit: TempUnit;
  locale: Locale;
  cityName: string;
  coordinates: Coordinates;
  activeLayer: WeatherMapLayer | null;
  setTheme: (theme: ThemeMode) => void;
  setVisualStyle: (style: VisualStyle) => void;
  setGlassTint: (tint: GlassTint) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  toggleFavoriteCity: (city: FavoriteCity) => void;
  setUnit: (unit: TempUnit) => void;
  setLocale: (locale: Locale) => void;
  setLocation: (cityName: string, coordinates: Coordinates) => void;
  setActiveLayer: (layer: WeatherMapLayer | null) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'system',
      visualStyle: 'liquid-glass',
      glassTint: 'blue',
      layoutMode: 'web',
      favoriteCities: [
        { name: 'İstanbul', coordinates: { lat: 41.0082, lon: 28.9784 } },
        { name: 'Ankara', coordinates: { lat: 39.9334, lon: 32.8597 } },
        { name: 'İzmir', coordinates: { lat: 38.4237, lon: 27.1428 } },
      ],
      unit: 'C',
      locale: 'tr',
      cityName: DEFAULT_CITY.name,
      coordinates: DEFAULT_CITY.coordinates,
      activeLayer: null,
      setTheme: (theme) => set({ theme }),
      setVisualStyle: (visualStyle) => set({ visualStyle }),
      setGlassTint: (glassTint) => set({ glassTint }),
      setLayoutMode: (layoutMode) => set({ layoutMode }),
      toggleFavoriteCity: (city) =>
        set((state) => {
          const exists = state.favoriteCities.some(
            (c) => c.name.toLowerCase() === city.name.toLowerCase()
          );
          return {
            favoriteCities: exists
              ? state.favoriteCities.filter(
                  (c) => c.name.toLowerCase() !== city.name.toLowerCase()
                )
              : [...state.favoriteCities, city],
          };
        }),
      setUnit: (unit) => set({ unit }),
      setLocale: (locale) => set({ locale }),
      setLocation: (cityName, coordinates) => set({ cityName, coordinates }),
      setActiveLayer: (activeLayer) => set({ activeLayer }),
    }),
    {
      name: 'weatherwise-preferences',
    }
  )
);
