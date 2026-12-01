import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { reverseGeocode, searchCities } from '@/lib/api/openweather';
import { searchTurkeyLocations } from '@/lib/data/turkeyLocations';

const ReverseSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');

  if (q && q.trim().length > 0) {
    const localMatches = searchTurkeyLocations(q, 5).map((loc) => ({
      name: loc.name,
      localName: loc.province ? `${loc.name}, ${loc.province}` : loc.name,
      country: 'TR',
      state: loc.province,
      coordinates: loc.coordinates,
    }));

    const remoteResults = localMatches.length < 5 ? await searchCities(q) : [];
    const seen = new Set(localMatches.map((m) => m.name.toLowerCase()));
    const combined = [
      ...localMatches,
      ...remoteResults.filter((r) => !seen.has(r.name.toLowerCase())),
    ].slice(0, 5);

    return NextResponse.json({ results: combined });
  }

  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  if (lat && lon) {
    const parsed = ReverseSchema.safeParse({ lat, lon });
    if (!parsed.success) {
      return NextResponse.json({ error: 'Geçersiz koordinat' }, { status: 400 });
    }
    const city = await reverseGeocode(parsed.data);
    return NextResponse.json({ results: city ? [city] : [] });
  }

  return NextResponse.json({ results: [] });
}
