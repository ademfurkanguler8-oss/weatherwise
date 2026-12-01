import { describe, expect, it } from 'vitest';
import { calculateDistance, formatDistance } from './distance';

describe('distance utilities', () => {
  it('calculates Haversine distance between two Istanbul landmarks', () => {
    const taksim = { lat: 41.0369, lon: 28.985 };
    const sultanahmet = { lat: 41.0054, lon: 28.9768 };

    const distance = calculateDistance(taksim, sultanahmet);
    expect(distance).toBeGreaterThan(3300);
    expect(distance).toBeLessThan(3800);
  });

  it('returns 0 for identical coordinates', () => {
    const point = { lat: 41.0082, lon: 28.9784 };
    expect(calculateDistance(point, point)).toBe(0);
  });

  it('formats meters and kilometers according to locale', () => {
    expect(formatDistance(450, 'tr')).toBe('450 m');
    expect(formatDistance(1500, 'tr')).toBe('1,5 km');
    expect(formatDistance(1500, 'en')).toBe('1.5 km');
  });
});
