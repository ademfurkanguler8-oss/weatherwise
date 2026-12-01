'use client';

import { useQuery } from '@tanstack/react-query';
import type { Coordinates, POI } from '@/types';

export interface POIsResponse {
  pois: POI[];
  isMock: boolean;
}

export function usePOIs(
  coords: Coordinates,
  radius = 3000,
  limit = 40
) {
  return useQuery<POIsResponse>({
    queryKey: ['pois', coords.lat, coords.lon, radius, limit],
    queryFn: async () => {
      const res = await fetch(
        `/api/pois?lat=${coords.lat}&lon=${coords.lon}&radius=${radius}&limit=${limit}`
      );
      if (!res.ok) {
        throw new Error('POIS_FETCH_FAILED');
      }
      return (await res.json()) as POIsResponse;
    },
    staleTime: 30 * 60 * 1000, // 30 dk
    retry: 1,
  });
}
