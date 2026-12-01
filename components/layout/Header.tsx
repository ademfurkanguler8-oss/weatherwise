'use client';

import { CloudSun } from 'lucide-react';
import type { CityResult, Locale } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { usePreferencesStore } from '@/lib/store/preferences';
import { cn } from '@/lib/utils/cn';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  locale: Locale;
  onSelectCity: (city: CityResult) => void;
  onUseMyLocation: () => void;
  isLocating: boolean;
}

export function Header({
  locale,
  onSelectCity,
  onUseMyLocation,
  isLocating,
}: HeaderProps) {
  const t = DICTIONARY[locale];
  const layoutMode = usePreferencesStore((s) => s.layoutMode);

  return (
    <header className="sticky top-0 z-40 border-b border-white/25 bg-white/70 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/75">
      <div
        className={cn(
          'mx-auto flex w-full flex-col gap-3 px-4 py-3',
          layoutMode === 'web'
            ? 'max-w-[1920px] lg:px-6 md:flex-row md:items-center md:justify-between'
            : 'max-w-[460px]'
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm">
              <CloudSun className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                {t.appName}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>

        <SearchBar
          locale={locale}
          onSelectCity={onSelectCity}
          onUseMyLocation={onUseMyLocation}
          isLocating={isLocating}
        />

        <div className="hidden md:block">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
