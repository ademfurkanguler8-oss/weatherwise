'use client';

import { useQuery } from '@tanstack/react-query';
import type {
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  Locale,
} from '@/types';

const WEATHER_CACHE_KEY = 'weatherwise-offline-weather';
const FORECAST_CACHE_KEY = 'weatherwise-offline-forecast';

export function useCurrentWeather(coords: Coordinates, locale: Locale) {
  return useQuery<CurrentWeather>({
    queryKey: ['weather', coords.lat, coords.lon, locale],
    queryFn: async () => {
      try {
        const res = await fetch(
          `/api/weather?lat=${coords.lat}&lon=${coords.lon}&lang=${locale}`
        );
        if (!res.ok) {
          throw new Error('WEATHER_FETCH_FAILED');
        }
        const data = (await res.json()) as CurrentWeather;
        if (typeof window !== 'undefined') {
          localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
        }
        return data;
      } catch (err) {
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem(WEATHER_CACHE_KEY);
          if (cached) {
            return JSON.parse(cached) as CurrentWeather;
          }
        }
        throw err;
      }
    },
    staleTime: 10 * 60 * 1000, // 10 dk
    retry: 1,
  });
}

export interface ForecastResponse {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  isMock: boolean;
}

export function useForecast(coords: Coordinates, locale: Locale) {
  return useQuery<ForecastResponse>({
    queryKey: ['forecast', coords.lat, coords.lon, locale],
    queryFn: async () => {
      try {
        const res = await fetch(
          `/api/forecast?lat=${coords.lat}&lon=${coords.lon}&lang=${locale}`
        );
        if (!res.ok) {
          throw new Error('FORECAST_FETCH_FAILED');
        }
        const data = (await res.json()) as ForecastResponse;
        if (typeof window !== 'undefined') {
          localStorage.setItem(FORECAST_CACHE_KEY, JSON.stringify(data));
        }
        return data;
      } catch (err) {
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem(FORECAST_CACHE_KEY);
          if (cached) {
            return JSON.parse(cached) as ForecastResponse;
          }
        }
        throw err;
      }
    },
    staleTime: 10 * 60 * 1000, // 10 dk
    retry: 1,
  });
}
