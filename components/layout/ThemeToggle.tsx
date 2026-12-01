'use client';

import { Monitor, Moon, Sun, Smartphone } from 'lucide-react';
import { usePreferencesStore, type GlassTint } from '@/lib/store/preferences';
import type { ThemeMode } from '@/types';
import { cn } from '@/lib/utils/cn';

export function ThemeToggle() {
  const {
    theme,
    visualStyle,
    glassTint,
    layoutMode,
    unit,
    locale,
    setTheme,
    setVisualStyle,
    setGlassTint,
    setLayoutMode,
    setUnit,
    setLocale,
  } = usePreferencesStore();

  const tints: { id: GlassTint; label: string; colorClass: string }[] = [
    { id: 'blue', label: 'Mavi', colorClass: 'bg-sky-400' },
    { id: 'pink', label: 'Pembe', colorClass: 'bg-pink-400' },
    { id: 'amber', label: 'Sarı', colorClass: 'bg-amber-400' },
    { id: 'purple', label: 'Mor', colorClass: 'bg-violet-400' },
    { id: 'emerald', label: 'Zümrüt', colorClass: 'bg-emerald-400' },
  ];

  const nextTheme: Record<ThemeMode, ThemeMode> = {
    system: 'light',
    light: 'dark',
    dark: 'system',
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setLayoutMode(layoutMode === 'web' ? 'mobile' : 'web')}
        title={layoutMode === 'web' ? 'Telefon Görünümüne Geç' : 'Geniş Web Görünümüne Geç'}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        {layoutMode === 'web' ? (
          <>
            <Monitor className="h-3.5 w-3.5" />
            <span>Web</span>
          </>
        ) : (
          <>
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobil</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() =>
          setVisualStyle(visualStyle === 'liquid-glass' ? 'classic' : 'liquid-glass')
        }
        title={visualStyle === 'liquid-glass' ? 'Tema 1 (Klasik) geç' : 'Liquid Glass geç'}
        className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        {visualStyle === 'liquid-glass' ? 'Glass' : 'Tema 1'}
      </button>

      {visualStyle === 'liquid-glass' && (
        <div
          className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/80 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-800"
          role="group"
          aria-label="Liquid Glass Rengi"
        >
          {tints.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setGlassTint(t.id)}
              title={t.label}
              aria-label={t.label}
              className={cn(
                'h-3.5 w-3.5 rounded-full transition-transform',
                t.colorClass,
                glassTint === t.id
                  ? 'scale-125 ring-2 ring-slate-900 ring-offset-1 dark:ring-white'
                  : 'opacity-65 hover:scale-110 hover:opacity-100'
              )}
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}
        aria-label="Toggle temperature unit"
        className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        °{unit}
      </button>

      <button
        type="button"
        onClick={() => setLocale(locale === 'tr' ? 'en' : 'tr')}
        aria-label="Toggle language"
        className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold uppercase text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        {locale}
      </button>

      <button
        type="button"
        onClick={() => setTheme(nextTheme[theme])}
        aria-label={`Theme: ${theme}`}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
        )}
      >
        {theme === 'light' ? (
          <Sun className="h-4 w-4 text-amber-500" />
        ) : theme === 'dark' ? (
          <Moon className="h-4 w-4 text-sky-400" />
        ) : (
          <Monitor className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
