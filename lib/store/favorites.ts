'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { POI } from '@/types';

interface FavoritesState {
  favorites: POI[];
  toggleFavorite: (poi: POI) => void;
  isFavorite: (id: string) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      toggleFavorite: (poi) => {
        const exists = get().favorites.some((item) => item.id === poi.id);
        if (exists) {
          set({
            favorites: get().favorites.filter((item) => item.id !== poi.id),
          });
        } else {
          set({ favorites: [poi, ...get().favorites] });
        }
      },
      isFavorite: (id) => get().favorites.some((item) => item.id === id),
      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: 'weatherwise-favorites',
    }
  )
);
