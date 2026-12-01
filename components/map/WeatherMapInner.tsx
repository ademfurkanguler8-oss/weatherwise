'use client';

import { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import { Play, Pause } from 'lucide-react';
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { ExternalLink, Search } from 'lucide-react';
import type {
  ActivityCategory,
  Coordinates,
  Locale,
  POI,
  WeatherMapLayer,
} from '@/types';
import { DICTIONARY } from '@/lib/i18n/dictionary';
import { formatDistance } from '@/lib/utils/distance';
import type { WeatherGridPoint } from '@/app/api/weather-grid/route';

const CATEGORY_COLORS: Record<ActivityCategory, string> = {
  nature: '#10b981',
  outdoor: '#22c55e',
  culture: '#8b5cf6',
  food: '#f59e0b',
  indoor: '#6366f1',
  sport: '#ef4444',
  water: '#06b6d4',
};

function getTempColor(temp: number): string {
  if (temp <= 0) return '#3b82f6';
  if (temp <= 10) return '#06b6d4';
  if (temp <= 20) return '#10b981';
  if (temp <= 28) return '#f59e0b';
  return '#ef4444';
}

function getPressureColor(pressure: number): string {
  if (pressure < 1005) return '#6366f1';
  if (pressure <= 1018) return '#0ea5e9';
  return '#f97316';
}

function createUserIcon() {
  return L.divIcon({
    className: 'weatherwise-user-marker',
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#0284c7;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(2,132,199,0.3);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function createPoiIcon(category: ActivityCategory) {
  const color = CATEGORY_COLORS[category] ?? '#0ea5e9';
  return L.divIcon({
    className: 'weatherwise-poi-marker',
    html: `<div style="width:22px;height:22px;border-radius:9999px;background:${color};border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><div style="width:6px;height:6px;border-radius:9999px;background:#fff;"></div></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11],
  });
}

function createGridBadgeIcon(
  layer: WeatherMapLayer,
  point: WeatherGridPoint
): L.DivIcon {
  if (layer === 'temp_new') {
    const bg = getTempColor(point.temp);
    return L.divIcon({
      className: 'weatherwise-grid-badge',
      html: `<div style="background:${bg};color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:9999px;border:2px solid rgba(255,255,255,0.9);box-shadow:0 2px 6px rgba(0,0,0,0.28);white-space:nowrap;">${point.temp}°C</div>`,
      iconSize: [44, 24],
      iconAnchor: [22, 12],
    });
  }

  if (layer === 'wind_new') {
    return L.divIcon({
      className: 'weatherwise-grid-badge',
      html: `<div style="background:rgba(15,23,42,0.86);color:#38bdf8;font-size:11px;font-weight:700;padding:2px 7px;border-radius:9999px;border:1.5px solid rgba(56,189,248,0.6);box-shadow:0 2px 6px rgba(0,0,0,0.28);display:flex;align-items:center;gap:4px;white-space:nowrap;"><span style="display:inline-block;transform:rotate(${point.windDeg}deg);">↑</span><span>${point.windSpeed}</span></div>`,
      iconSize: [54, 24],
      iconAnchor: [27, 12],
    });
  }

  const bg = getPressureColor(point.pressure);
  return L.divIcon({
    className: 'weatherwise-grid-badge',
    html: `<div style="background:${bg};color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:9999px;border:1.5px solid rgba(255,255,255,0.85);box-shadow:0 2px 6px rgba(0,0,0,0.25);white-space:nowrap;">${point.pressure} hPa</div>`,
    iconSize: [64, 22],
    iconAnchor: [32, 11],
  });
}

function RecenterMap({ center }: { center: Coordinates }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lon], map.getZoom(), { animate: true });
  }, [center.lat, center.lon, map]);
  return null;
}

function MapInteractionHandler({
  onMoveEnd,
  onViewportChange,
}: {
  onMoveEnd: (center: Coordinates) => void;
  onViewportChange: (center: Coordinates, zoom: number) => void;
}) {
  useMapEvents({
    dragend: (e) => {
      const map = e.target;
      const c = map.getCenter();
      const coords = {
        lat: Number(c.lat.toFixed(4)),
        lon: Number(c.lng.toFixed(4)),
      };
      onMoveEnd(coords);
      onViewportChange(coords, map.getZoom());
    },
    zoomend: (e) => {
      const map = e.target;
      const c = map.getCenter();
      onViewportChange(
        { lat: Number(c.lat.toFixed(4)), lon: Number(c.lng.toFixed(4)) },
        map.getZoom()
      );
    },
  });
  return null;
}

interface WeatherMapInnerProps {
  center: Coordinates;
  pois: POI[];
  activeLayer: WeatherMapLayer | null;
  locale: Locale;
  selectedPoiId?: string | null;
  onSearchArea: (coords: Coordinates) => void;
}

export default function WeatherMapInner({
  center,
  pois,
  activeLayer,
  locale,
  selectedPoiId,
  onSearchArea,
}: WeatherMapInnerProps) {
  const t = DICTIONARY[locale];
  const [zoom, setZoom] = useState(11);
  const [viewCenter, setViewCenter] = useState<Coordinates>(center);
  const [pendingCenter, setPendingCenter] = useState<Coordinates | null>(null);
  const [gridPoints, setGridPoints] = useState<WeatherGridPoint[]>([]);
  const [radarFrames, setRadarFrames] = useState<{ time: number; path: string; host: string }[]>([]);
  const [radarIndex, setRadarIndex] = useState(0);
  const [isRadarPlaying, setIsRadarPlaying] = useState(false);

  // Yağış radarı karelerini çek
  useEffect(() => {
    if (activeLayer !== 'precipitation_new') {
      setIsRadarPlaying(false);
      return;
    }
    fetch('/api/radar-frames')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.frames) && d.frames.length > 0) {
          setRadarFrames(d.frames);
          setRadarIndex(Math.max(0, d.frames.length - 4)); // Son geçmiş karede başla
        }
      })
      .catch(() => {});
  }, [activeLayer]);

  // Radar animasyonu
  useEffect(() => {
    if (!isRadarPlaying || radarFrames.length === 0) return;
    const timer = setInterval(() => {
      setRadarIndex((prev) => (prev + 1) % radarFrames.length);
    }, 750);
    return () => clearInterval(timer);
  }, [isRadarPlaying, radarFrames.length]);

  useEffect(() => {
    setViewCenter(center);
  }, [center]);

  const isGridLayer =
    activeLayer === 'temp_new' ||
    activeLayer === 'wind_new' ||
    activeLayer === 'pressure_new';

  useEffect(() => {
    if (!isGridLayer) {
      setGridPoints([]);
      return;
    }

    const span = zoom >= 12 ? 0.35 : zoom >= 9 ? 1.5 : zoom >= 6 ? 4 : 8;
    let cancelled = false;

    fetch(
      `/api/weather-grid?lat=${viewCenter.lat}&lon=${viewCenter.lon}&span=${span}`
    )
      .then((res) => res.json())
      .then((data: { points?: WeatherGridPoint[] }) => {
        if (!cancelled) {
          setGridPoints(data.points ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) setGridPoints([]);
      });

    return () => {
      cancelled = true;
    };
  }, [isGridLayer, activeLayer, viewCenter.lat, viewCenter.lon, zoom]);

  const userIcon = useMemo(() => createUserIcon(), []);

  const visiblePois = useMemo(() => {
    const maxCount = zoom >= 14 ? 40 : zoom >= 12 ? 25 : 10;
    return pois.slice(0, maxCount);
  }, [pois, zoom]);

  const circleRadiusMeters =
    zoom >= 12 ? 7000 : zoom >= 9 ? 35000 : zoom >= 6 ? 95000 : 180000;

  return (
    <div className="relative h-[360px] w-full overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-800 sm:h-[400px]">
      <MapContainer
        center={[center.lat, center.lon]}
        zoom={11}
        scrollWheelZoom={true}
        className="z-0 h-full w-full"
      >
        <RecenterMap center={center} />
        <MapInteractionHandler
          onMoveEnd={(c) => setPendingCenter(c)}
          onViewportChange={(c, z) => {
            setViewCenter(c);
            setZoom(z);
          }}
        />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {(activeLayer === 'precipitation_new' || activeLayer === 'clouds_new') && (
          <TileLayer
            key={
              activeLayer === 'precipitation_new' && radarFrames[radarIndex]
                ? `radar-${radarFrames[radarIndex].time}`
                : activeLayer
            }
            url={
              activeLayer === 'precipitation_new' && radarFrames[radarIndex]
                ? `${radarFrames[radarIndex].host}${radarFrames[radarIndex].path}/256/{z}/{x}/{y}/2/1_1.png`
                : `/api/weather-tile/${activeLayer}/{z}/{x}/{y}`
            }
            opacity={0.7}
            maxNativeZoom={7}
            maxZoom={18}
          />
        )}

        {isGridLayer &&
          activeLayer &&
          gridPoints.map((pt, idx) => (
            <div key={`${pt.lat}-${pt.lon}-${idx}`}>
              {activeLayer === 'temp_new' && (
                <Circle
                  center={[pt.lat, pt.lon]}
                  radius={circleRadiusMeters}
                  pathOptions={{
                    stroke: false,
                    fillColor: getTempColor(pt.temp),
                    fillOpacity: 0.22,
                  }}
                />
              )}
              <Marker
                position={[pt.lat, pt.lon]}
                icon={createGridBadgeIcon(activeLayer, pt)}
                interactive={false}
              />
            </div>
          ))}

        <Marker position={[center.lat, center.lon]} icon={userIcon}>
          <Popup>
            <div className="text-xs font-semibold">
              {locale === 'tr' ? 'Seçili Konum' : 'Selected Location'}
            </div>
          </Popup>
        </Marker>

        {visiblePois.map((poi) => (
          <Marker
            key={poi.id}
            position={[poi.coordinates.lat, poi.coordinates.lon]}
            icon={createPoiIcon(poi.category)}
            opacity={selectedPoiId && selectedPoiId !== poi.id ? 0.65 : 1}
          >
            <Popup>
              <div className="min-w-[160px] space-y-1 text-xs">
                <div className="font-bold text-slate-900">{poi.name}</div>
                <div className="text-slate-600">
                  {t.categories[poi.category]} •{' '}
                  {formatDistance(poi.distance, locale)}
                </div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${poi.coordinates.lat},${poi.coordinates.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 pt-1 font-medium text-sky-600 hover:underline"
                >
                  {t.directions}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {activeLayer && (
        <div className="pointer-events-none absolute right-3 top-3 z-[400] rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          {t.layers[activeLayer]}
        </div>
      )}

      {activeLayer === 'precipitation_new' && radarFrames.length > 0 && (
        <div className="absolute bottom-3 left-3 z-[400] flex items-center gap-2 rounded-full border border-white/20 bg-slate-900/80 px-3 py-1.5 text-xs text-white shadow-lg backdrop-blur-md">
          <button
            type="button"
            onClick={() => setIsRadarPlaying((p) => !p)}
            aria-label={isRadarPlaying ? 'Radarı Durdur' : 'Radarı Oynat'}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white transition hover:bg-sky-400"
          >
            {isRadarPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 pl-0.5" />}
          </button>
          <span className="font-mono text-[11px] font-semibold">
            {new Date(radarFrames[radarIndex].time * 1000).toLocaleTimeString(
              locale === 'tr' ? 'tr-TR' : 'en-US',
              { hour: '2-digit', minute: '2-digit' }
            )}
          </span>
          <div className="flex items-center gap-1">
            {radarFrames.map((f, idx) => (
              <button
                key={f.time}
                type="button"
                onClick={() => {
                  setIsRadarPlaying(false);
                  setRadarIndex(idx);
                }}
                aria-label={`Radar frame ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === radarIndex ? 'w-4 bg-sky-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {pendingCenter && (
        <button
          type="button"
          onClick={() => {
            onSearchArea(pendingCenter);
            setPendingCenter(null);
          }}
          className="absolute bottom-4 left-1/2 z-[400] inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-700"
        >
          <Search className="h-3.5 w-3.5" />
          {t.searchThisArea}
        </button>
      )}
    </div>
  );
}
