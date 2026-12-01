'use client';

import { useState } from 'react';
import { usePreferencesStore } from '@/lib/store/preferences';
import type { CityResult } from '@/types';

export function useGeolocation() {
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setLocation = usePreferencesStore((s) => s.setLocation);
  const locale = usePreferencesStore((s) => s.locale);

  const requestLocation = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setError(
        locale === 'tr'
          ? 'Tarayıcınız konum özelliğini desteklemiyor.'
          : 'Geolocation is not supported by your browser.'
      );
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: Number(position.coords.latitude.toFixed(4)),
          lon: Number(position.coords.longitude.toFixed(4)),
        };

        try {
          const res = await fetch(
            `/api/geocode?lat=${coords.lat}&lon=${coords.lon}`
          );
          const data = (await res.json()) as { results?: CityResult[] };
          const city = data.results?.[0];
          const label = city?.localName || city?.name || 'Konumum';
          setLocation(label, coords);
        } catch {
          setLocation(locale === 'tr' ? 'Konumum' : 'My Location', coords);
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setError(
          locale === 'tr'
            ? 'Konum izni reddedildi, varsayılan konum kullanılıyor.'
            : 'Location permission denied, using default city.'
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  return { requestLocation, isLocating, error, clearError: () => setError(null) };
}
