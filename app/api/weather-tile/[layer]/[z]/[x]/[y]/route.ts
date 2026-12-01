import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_LAYERS = new Set([
  'temp_new',
  'precipitation_new',
  'wind_new',
  'clouds_new',
  'pressure_new',
]);

const TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

interface RainViewerCache {
  fetchedAt: number;
  host: string;
  radarPath?: string;
  cloudPath?: string;
}

let rainViewerCache: RainViewerCache | null = null;

async function getRainViewerPaths(): Promise<RainViewerCache | null> {
  const now = Date.now();
  if (rainViewerCache && now - rainViewerCache.fetchedAt < 5 * 60 * 1000) {
    return rainViewerCache;
  }

  try {
    const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
    if (!res.ok) return null;
    const data = (await res.json()) as {
      host?: string;
      radar?: { past?: Array<{ path: string }> };
      satellite?: { infrared?: Array<{ path: string }> };
    };

    const host = data.host || 'https://tilecache.rainviewer.com';
    const past = data.radar?.past ?? [];
    const infrared = data.satellite?.infrared ?? [];

    rainViewerCache = {
      fetchedAt: now,
      host,
      radarPath: past[past.length - 1]?.path,
      cloudPath: infrared[infrared.length - 1]?.path,
    };
    return rainViewerCache;
  } catch {
    return null;
  }
}

export async function GET(
  _request: NextRequest,
  context: {
    params: Promise<{ layer: string; z: string; x: string; y: string }>;
  }
) {
  const { layer, z, x, y } = await context.params;
  if (!ALLOWED_LAYERS.has(layer)) {
    return new NextResponse('Invalid layer', { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();

  // OpenWeatherMap API anahtarı yoksa Yağış ve Bulut katmanları için ücretsiz RainViewer kullan
  if (!apiKey || apiKey === 'your_openweathermap_api_key_here') {
    if (layer === 'precipitation_new' || layer === 'clouds_new') {
      const rv = await getRainViewerPaths();
      const path =
        layer === 'precipitation_new' ? rv?.radarPath : rv?.cloudPath;
      if (rv && path) {
        const colorScheme = layer === 'precipitation_new' ? '2/1_1.png' : '0/0_0.png';
        const tileUrl = `${rv.host}${path}/256/${z}/${x}/${y}/${colorScheme}`;
        try {
          const res = await fetch(tileUrl);
          if (res.ok) {
            const buf = await res.arrayBuffer();
            return new NextResponse(buf, {
              status: 200,
              headers: {
                'Content-Type': 'image/png',
                'Cache-Control': 'public, max-age=300',
              },
            });
          }
        } catch {
          // Fallback to transparent
        }
      }
    }

    return new NextResponse(TRANSPARENT_PNG, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  const tileUrl = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${apiKey}`;
  try {
    const res = await fetch(tileUrl);
    if (!res.ok) {
      return new NextResponse(TRANSPARENT_PNG, {
        status: 200,
        headers: { 'Content-Type': 'image/png' },
      });
    }
    const arrayBuffer = await res.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=600',
      },
    });
  } catch {
    return new NextResponse(TRANSPARENT_PNG, {
      status: 200,
      headers: { 'Content-Type': 'image/png' },
    });
  }
}
