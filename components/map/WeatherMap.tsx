'use client';

import dynamic from 'next/dynamic';
import type { Coordinates, Locale, POI, WeatherMapLayer } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { LayerSelector } from './LayerSelector';

const WeatherMapInner = dynamic(() => import('./WeatherMapInner'), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800 sm:h-[400px]" />
  ),
});

interface WeatherMapProps {
  center: Coordinates;
  pois: POI[];
  activeLayer: WeatherMapLayer | null;
  onSelectLayer: (layer: WeatherMapLayer | null) => void;
  locale: Locale;
  selectedPoiId?: string | null;
  onSearchArea: (coords: Coordinates) => void;
}

export function WeatherMap({
  center,
  pois,
  activeLayer,
  onSelectLayer,
  locale,
  selectedPoiId,
  onSearchArea,
}: WeatherMapProps) {
  const t = DICTIONARY[locale];

  return (
    <section
      aria-label={t.mapTitle}
      className="rounded-2xl border border-white/30 bg-white/75 p-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/75"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {t.mapTitle}
        </h3>
        <LayerSelector
          activeLayer={activeLayer}
          onSelect={onSelectLayer}
          locale={locale}
        />
      </div>

      <WeatherMapInner
        center={center}
        pois={pois}
        activeLayer={activeLayer}
        locale={locale}
        selectedPoiId={selectedPoiId}
        onSearchArea={onSearchArea}
      />
    </section>
  );
}
