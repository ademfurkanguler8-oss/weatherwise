import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { fetchNearbyPOIs } from '@/lib/api/overpass';
import { checkRateLimit } from '@/lib/api/rateLimit';

const QuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  radius: z.coerce.number().min(300).max(10000).optional().default(3000),
  limit: z.coerce.number().min(5).max(80).optional().default(40),
});

export async function GET(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? 'local';
  if (!checkRateLimit(`pois:${ip}`, 40)) {
    return NextResponse.json(
      { error: 'Çok fazla istek, lütfen biraz bekle.' },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    lat: searchParams.get('lat'),
    lon: searchParams.get('lon'),
    radius: searchParams.get('radius') ?? 3000,
    limit: searchParams.get('limit') ?? 40,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Geçersiz POI sorgu parametreleri.' },
      { status: 400 }
    );
  }

  const data = await fetchNearbyPOIs(
    { lat: parsed.data.lat, lon: parsed.data.lon },
    parsed.data.radius,
    parsed.data.limit
  );
  return NextResponse.json(data);
}
