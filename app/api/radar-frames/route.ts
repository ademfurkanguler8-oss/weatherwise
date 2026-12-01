import { NextResponse } from 'next/server';

export interface RadarFrame {
  time: number;
  path: string;
}

export async function GET() {
  try {
    const res = await fetch('https://api.rainviewer.com/public/weather-maps.json', {
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      return NextResponse.json({ frames: [] });
    }
    const data = await res.json();
    const past: RadarFrame[] = (data?.radar?.past || []).slice(-6);
    const nowcast: RadarFrame[] = (data?.radar?.nowcast || []).slice(0, 3);
    const frames = [...past, ...nowcast].map((f) => ({
      time: f.time,
      path: f.path,
      host: data?.host || 'https://tilecache.rainviewer.com',
    }));

    return NextResponse.json({ frames });
  } catch {
    return NextResponse.json({ frames: [] });
  }
}
