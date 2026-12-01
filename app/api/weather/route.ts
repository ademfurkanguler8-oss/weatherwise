import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fetchCurrentWeather } from '@/lib/api/openweather';
import { checkRateLimit } from '@/lib/api/rateLimit';

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  lang: z.enum(['tr', 'en']).optional().default('tr'),
});

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(`weather:${ip}`)) {
    return NextResponse.json(
      { error: 'Çok fazla istek, lütfen biraz bekle.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    lat: searchParams.get('lat'),
    lon: searchParams.get('lon'),
    lang: searchParams.get('lang') ?? 'tr',
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Geçersiz koordinat parametreleri.' },
      { status: 400 }
    );
  }

  try {
    const data = await fetchCurrentWeather(
      { lat: parsed.data.lat, lon: parsed.data.lon },
      parsed.data.lang
    );
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    const status = message === 'RATE_LIMIT' ? 429 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
