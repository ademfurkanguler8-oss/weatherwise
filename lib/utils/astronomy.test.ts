import { describe, expect, it } from 'vitest';
import {
  computeDewPoint,
  getDaylightProgress,
  getMoonPhase,
} from './astronomy';

describe('astronomy & atmosphere utilities', () => {
  it('computes moon phase with valid illumination percentage', () => {
    const phase = getMoonPhase(new Date('2026-11-30T20:00:00Z'), 'tr');
    expect(phase.illumination).toBeGreaterThanOrEqual(0);
    expect(phase.illumination).toBeLessThanOrEqual(100);
    expect(phase.name.length).toBeGreaterThan(0);
  });

  it('computes daylight duration and progress percentage', () => {
    const sunrise = Date.UTC(2026, 5, 1, 5, 0, 0);
    const sunset = Date.UTC(2026, 5, 1, 20, 0, 0);
    const noon = Date.UTC(2026, 5, 1, 12, 30, 0);

    const info = getDaylightProgress(sunrise, sunset, noon);
    expect(info.durationHours).toBe(15);
    expect(info.durationMinutes).toBe(0);
    expect(info.progressPercent).toBe(50);
    expect(info.isDaylight).toBe(true);
  });

  it('computes dew point using Magnus formula', () => {
    expect(computeDewPoint(20, 50)).toBe(9);
    expect(computeDewPoint(25, 100)).toBe(25);
  });
});
