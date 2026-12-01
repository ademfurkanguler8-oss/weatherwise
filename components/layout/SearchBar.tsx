'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Navigation, Search } from 'lucide-react';
import type { CityResult, Locale } from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';

interface SearchBarProps {
  locale: Locale;
  onSelectCity: (city: CityResult) => void;
  onUseMyLocation: () => void;
  isLocating: boolean;
}

export function SearchBar({
  locale,
  onSelectCity,
  onUseMyLocation,
  isLocating,
}: SearchBarProps) {
  const t = DICTIONARY[locale];
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(trimmed)}`
        );
        const data = (await res.json()) as { results?: CityResult[] };
        setResults((data.results ?? []).slice(0, 5));
        setIsOpen(true);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative flex w-full max-w-xl gap-2">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsOpen(false);
          }}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="w-full rounded-xl border border-slate-200/80 bg-white/90 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-slate-700 dark:bg-slate-800/90 dark:text-white"
        />
        {isSearching && (
          <Loader2 className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-sky-500" />
        )}

        {isOpen && results.length > 0 && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
          >
            {results.map((city, idx) => (
              <li key={`${city.name}-${city.coordinates.lat}-${idx}`}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCity(city);
                    setQuery(city.localName || city.name);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-slate-800 hover:bg-sky-50 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <MapPin className="h-4 w-4 shrink-0 text-sky-500" />
                  <span className="font-medium">
                    {city.localName || city.name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {city.state ? `${city.state}, ` : ''}
                    {city.country}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={onUseMyLocation}
        disabled={isLocating}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-60"
      >
        {isLocating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Navigation className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">
          {isLocating ? t.locating : t.useMyLocation}
        </span>
      </button>
    </div>
  );
}
