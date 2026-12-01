import type { Locale } from '@/types';
import { getAqiInfo } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

export function AirQualityBadge({
  aqiLevel = 1,
  aqi,
  locale,
  labelPrefix,
}: {
  aqiLevel?: 1 | 2 | 3 | 4 | 5;
  aqi?: number;
  locale: Locale;
  labelPrefix: string;
}) {
  const info = getAqiInfo(aqiLevel, locale);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        info.colorClass
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', info.dotClass)} />
      <span>
        {labelPrefix}: {info.label}
        {typeof aqi === 'number' ? ` (${aqi})` : ''}
      </span>
    </span>
  );
}
