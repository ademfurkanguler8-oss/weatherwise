import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fetchCurrentWeather } from '@/lib/api/openweather';

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    lat: searchParams.get('lat'),
    lon: searchParams.get('lon'),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Geçersiz koordinat parametreleri.' },
      { status: 400 }
    );
  }

  try {
    const weather = await fetchCurrentWeather(parsed.data);
    return NextResponse.json({
      aqi: weather.aqi ?? 34,
      aqiLevel: weather.aqiLevel ?? 1,
      isMock: weather.isMock ?? false,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
