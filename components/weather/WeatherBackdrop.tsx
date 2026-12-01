'use client';

import { useMemo } from 'react';
import type { WeatherCondition } from '@/types';

interface WeatherBackdropProps {
  condition?: WeatherCondition;
}

export function WeatherBackdrop({ condition = 'clear' }: WeatherBackdropProps) {
  const drops = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        id: i,
        left: `${(i * 2.13) % 100}%`,
        delay: `${((i * 0.37) % 2.2).toFixed(2)}s`,
        duration: `${(0.65 + (i % 5) * 0.12).toFixed(2)}s`,
        opacity: 0.3 + (i % 4) * 0.14,
      })),
    []
  );

  const flakes = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 2.85) % 100}%`,
        delay: `${((i * 0.45) % 4).toFixed(2)}s`,
        duration: `${(4 + (i % 4) * 1.1).toFixed(2)}s`,
        size: 4 + (i % 4) * 2,
      })),
    []
  );

  const ribbonColors =
    condition === 'clear'
      ? { start: '#0284c7', mid: '#2563eb', end: '#f59e0b' }
      : condition === 'rain' || condition === 'drizzle' || condition === 'thunderstorm'
        ? { start: '#1d4ed8', mid: '#4f46e5', end: '#06b6d4' }
        : condition === 'snow'
          ? { start: '#38bdf8', mid: '#818cf8', end: '#e0f2fe' }
          : { start: '#2563eb', mid: '#0ea5e9', end: '#6366f1' };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Akışkan Liquid Glass arka plan dalgası */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-75 dark:opacity-55"
      >
        <defs>
          <linearGradient id="wwRibbon" x1="0%" y1="60%" x2="100%" y2="20%">
            <stop offset="0%" stopColor={ribbonColors.start} />
            <stop offset="50%" stopColor={ribbonColors.mid} />
            <stop offset="100%" stopColor={ribbonColors.end} />
          </linearGradient>
          <filter id="wwBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <path
          d="M-80,650 C260,420 540,720 880,480 C1140,300 1320,420 1520,200 L1520,380 C1300,590 1120,470 860,640 C520,860 240,560 -80,790 Z"
          fill="url(#wwRibbon)"
          filter="url(#wwBlur)"
        />
      </svg>

      {/* Canlı ışık küreleri */}
      <div
        className={
          condition === 'clear'
            ? 'absolute -right-24 -top-24 h-96 w-96 animate-pulse rounded-full bg-amber-400/40 blur-3xl dark:bg-amber-500/25'
            : 'absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sky-500/30 blur-3xl dark:bg-indigo-500/25'
        }
      />
      <div className="absolute -bottom-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-blue-500/25 blur-3xl dark:bg-sky-600/20" />

      {/* Bulutlu / Sisli */}
      {(condition === 'clouds' || condition === 'mist' || condition === 'fog') && (
        <>
          <div className="weather-cloud-drift absolute left-[-15%] top-14 h-36 w-80 rounded-full bg-white/50 blur-2xl dark:bg-slate-300/15" />
          <div
            className="weather-cloud-drift absolute left-[25%] top-32 h-44 w-96 rounded-full bg-white/45 blur-3xl dark:bg-slate-400/15"
            style={{ animationDelay: '-9s', animationDuration: '28s' }}
          />
          <div
            className="weather-cloud-drift absolute left-[60%] top-10 h-32 w-72 rounded-full bg-white/40 blur-2xl dark:bg-slate-300/15"
            style={{ animationDelay: '-16s', animationDuration: '24s' }}
          />
        </>
      )}

      {/* Yağmurlu / Çiseleyen / Fırtına */}
      {(condition === 'rain' ||
        condition === 'drizzle' ||
        condition === 'thunderstorm') && (
        <div className="absolute inset-0">
          {drops.map((d) => (
            <span
              key={d.id}
              className="weather-rain-drop absolute -top-10 w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-300/80 to-white/90"
              style={{
                left: d.left,
                height: condition === 'drizzle' ? '18px' : '28px',
                opacity: d.opacity,
                animationDelay: d.delay,
                animationDuration: d.duration,
              }}
            />
          ))}
          {condition === 'thunderstorm' && (
            <div className="weather-lightning absolute inset-0 bg-indigo-100/25 dark:bg-sky-200/15" />
          )}
        </div>
      )}

      {/* Karlı */}
      {condition === 'snow' && (
        <div className="absolute inset-0">
          {flakes.map((f) => (
            <span
              key={f.id}
              className="weather-snow-flake absolute -top-6 rounded-full bg-white/90 shadow-sm"
              style={{
                left: f.left,
                width: `${f.size}px`,
                height: `${f.size}px`,
                animationDelay: f.delay,
                animationDuration: f.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
