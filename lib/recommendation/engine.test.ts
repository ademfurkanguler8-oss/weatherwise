import { describe, expect, it } from 'vitest';
import type { CurrentWeather, POI } from '@/types';
import {
  filterAndSortSuggestions,
  generateActivitySuggestions,
} from './engine';

const baseWeather: CurrentWeather = {
  temp: 22,
  feelsLike: 22,
  condition: 'clear',
  description: 'Açık',
  icon: '01d',
  humidity: 50,
  windSpeed: 12,
  windDeg: 90,
  pressure: 1015,
  visibility: 10000,
  uvIndex: 5,
  sunrise: Date.now() - 3600000,
  sunset: Date.now() + 3600000,
  aqi: 30,
  aqiLevel: 1,
  updatedAt: Date.now(),
};

const samplePois: POI[] = [
  {
    id: 'park-1',
    name: 'Şehir Parkı',
    category: 'nature',
    subcategory: 'park',
    coordinates: { lat: 41.01, lon: 28.98 },
    distance: 400,
    indoor: false,
  },
  {
    id: 'museum-1',
    name: 'Sanat Müzesi',
    category: 'culture',
    subcategory: 'museum',
    coordinates: { lat: 41.012, lon: 28.982 },
    distance: 800,
    indoor: true,
  },
  {
    id: 'beach-1',
    name: 'Sahil Plajı',
    category: 'water',
    subcategory: 'beach',
    coordinates: { lat: 41.015, lon: 28.985 },
    distance: 1500,
    indoor: false,
  },
  {
    id: 'trail-1',
    name: 'Doğa Yürüyüş Parkuru',
    category: 'outdoor',
    subcategory: 'hiking_trail',
    coordinates: { lat: 41.02, lon: 28.99 },
    distance: 2200,
    indoor: false,
  },
  {
    id: 'sport-1',
    name: 'Açık Hava Tenis Kortu',
    category: 'sport',
    subcategory: 'gym',
    coordinates: { lat: 41.014, lon: 28.981 },
    distance: 900,
    indoor: false,
  },
];

describe('recommendation engine', () => {
  it('ranks outdoor nature spots higher on a clear sunny day', () => {
    const results = generateActivitySuggestions({
      weather: baseWeather,
      pois: samplePois,
      hourOfDay: 13,
    });
    expect(results[0].poi.id).toBe('park-1');
  });

  it('hides all outdoor activities during thunderstorm', () => {
    const results = generateActivitySuggestions({
      weather: { ...baseWeather, condition: 'thunderstorm' },
      pois: samplePois,
    });
    expect(results.every((r) => r.poi.indoor)).toBe(true);
    expect(results.map((r) => r.poi.id)).toEqual(['museum-1']);
  });

  it('hides outdoor activities when raining and AQI > 100', () => {
    const results = generateActivitySuggestions({
      weather: { ...baseWeather, condition: 'rain', aqi: 135 },
      pois: samplePois,
    });
    expect(results.every((r) => r.poi.indoor)).toBe(true);
  });

  it('hides beaches when snowing and temp < 0', () => {
    const results = generateActivitySuggestions({
      weather: { ...baseWeather, condition: 'snow', temp: -3 },
      pois: samplePois,
    });
    expect(results.some((r) => r.poi.subcategory === 'beach')).toBe(false);
    expect(results.some((r) => r.poi.subcategory === 'hiking_trail')).toBe(true);
  });

  it('adds sunscreen warning for outdoor POIs when UV > 8', () => {
    const results = generateActivitySuggestions({
      weather: { ...baseWeather, uvIndex: 9 },
      pois: samplePois,
    });
    const park = results.find((r) => r.poi.id === 'park-1');
    const museum = results.find((r) => r.poi.id === 'museum-1');
    expect(park?.warning).toContain('UV');
    expect(museum?.warning).toBeUndefined();
  });

  it('penalizes outdoor sport when windSpeed > 40 km/h', () => {
    const calm = generateActivitySuggestions({
      weather: { ...baseWeather, windSpeed: 10 },
      pois: samplePois,
    }).find((r) => r.poi.id === 'sport-1')!;

    const windy = generateActivitySuggestions({
      weather: { ...baseWeather, windSpeed: 50 },
      pois: samplePois,
    }).find((r) => r.poi.id === 'sport-1')!;

    expect(windy.score).toBeLessThan(calm.score);
  });

  it('filters by distance, indoorFilter, favorites, and sorts', () => {
    const scored = generateActivitySuggestions({
      weather: baseWeather,
      pois: samplePois,
    });

    const indoorOnly = filterAndSortSuggestions(
      scored,
      {
        category: 'all',
        maxDistance: 5000,
        indoorFilter: 'indoor',
        onlyFavorites: false,
        sortBy: 'score',
      },
      []
    );
    expect(indoorOnly.map((s) => s.poi.id)).toEqual(['museum-1']);

    const favOnly = filterAndSortSuggestions(
      scored,
      {
        category: 'all',
        maxDistance: 5000,
        indoorFilter: 'all',
        onlyFavorites: true,
        sortBy: 'distance',
      },
      ['beach-1', 'park-1']
    );
    expect(favOnly.map((s) => s.poi.id)).toEqual(['park-1', 'beach-1']);
  });
});
