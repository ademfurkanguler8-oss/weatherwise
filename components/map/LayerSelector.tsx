'use client';

import type { Locale, WeatherMapLayer } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { cn } from '@/lib/utils/cn';

const LAYERS: WeatherMapLayer[] = [
  'temp_new',
  'precipitation_new',
  'wind_new',
  'clouds_new',
  'pressure_new',
];

interface LayerSelectorProps {
  activeLayer: WeatherMapLayer | null;
  onSelect: (layer: WeatherMapLayer | null) => void;
  locale: Locale;
}

export function LayerSelector({
  activeLayer,
  onSelect,
  locale,
}: LayerSelectorProps) {
  const t = DICTIONARY[locale];

  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="group"
      aria-label={t.mapTitle}
    >
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          'rounded-lg px-2.5 py-1 text-xs font-medium transition',
          activeLayer === null
            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
            : 'bg-white/80 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700'
        )}
      >
        {t.layerOff}
      </button>
      {LAYERS.map((layer) => (
        <button
          key={layer}
          type="button"
          onClick={() => onSelect(activeLayer === layer ? null : layer)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-xs font-medium transition',
            activeLayer === layer
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white/80 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700'
          )}
        >
          {t.layers[layer]}
        </button>
      ))}
    </div>
  );
}
