import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  span: z.coerce.number().min(0.1).max(20).optional().default(4),
});

export interface WeatherGridPoint {
  lat: number;
  lon: number;
  temp: number;
  windSpeed: number;
  windDeg: number;
  pressure: number;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    lat: searchParams.get('lat'),
    lon: searchParams.get('lon'),
    span: searchParams.get('span') ?? 4,
  });

  if (!parsed.success) {
    return NextResponse.json({ points: [] }, { status: 400 });
  }

  const { lat, lon, span } = parsed.data;
  const offsets = [-0.75, -0.25, 0.25, 0.75];
  const lats: number[] = [];
  const lons: number[] = [];

  for (const dLat of offsets) {
    for (const dLon of offsets) {
      const pLat = Math.max(-85, Math.min(85, Number((lat + dLat * span).toFixed(3))));
      const pLon = Math.max(-180, Math.min(180, Number((lon + dLon * span * 1.3).toFixed(3))));
      lats.push(pLat);
      lons.push(pLon);
    }
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats.join(',')}&longitude=${lons.join(',')}` +
      `&current=temperature_2m,wind_speed_10m,wind_direction_10m,surface_pressure`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) {
      return NextResponse.json({ points: [] }, { status: 502 });
    }

    const raw = (await res.json()) as Array<{
      latitude: number;
      longitude: number;
      current: {
        temperature_2m: number;
        wind_speed_10m: number;
        wind_direction_10m: number;
        surface_pressure: number;
      };
    }>;

    const points: WeatherGridPoint[] = (Array.isArray(raw) ? raw : [raw]).map(
      (item, i) => ({
        lat: lats[i] ?? item.latitude,
        lon: lons[i] ?? item.longitude,
        temp: Math.round(item.current.temperature_2m),
        windSpeed: Math.round(item.current.wind_speed_10m),
        windDeg: Math.round(item.current.wind_direction_10m),
        pressure: Math.round(item.current.surface_pressure),
      })
    );

    return NextResponse.json({ points });
  } catch {
    return NextResponse.json({ points: [] });
  }
}
