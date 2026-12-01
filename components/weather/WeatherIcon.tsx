import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Sun,
} from 'lucide-react';
import type { WeatherCondition } from '@/types';
import { cn } from '@/lib/utils/cn';

export function WeatherIcon({
  condition,
  className,
}: {
  condition: WeatherCondition;
  className?: string;
}) {
  switch (condition) {
    case 'clear':
      return <Sun className={cn('text-amber-400', className)} aria-hidden="true" />;
    case 'clouds':
      return <Cloud className={cn('text-slate-400', className)} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={cn('text-sky-500', className)} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={cn('text-sky-400', className)} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning className={cn('text-indigo-500', className)} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={cn('text-cyan-300', className)} aria-hidden="true" />;
    case 'mist':
    case 'fog':
      return <CloudFog className={cn('text-slate-400', className)} aria-hidden="true" />;
  }
}
