import { z } from 'zod';
import type { ActivityCategory, Coordinates, POI } from '@/types';
import { calculateDistance } from '@/lib/utils/distance';
import { getMockPOIs } from './mockData';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

const OverpassResponseSchema = z.object({
  elements: z.array(
    z.object({
      id: z.number(),
      type: z.string(),
      lat: z.number().optional(),
      lon: z.number().optional(),
      center: z
        .object({
          lat: z.number(),
          lon: z.number(),
        })
        .optional(),
      tags: z.record(z.string(), z.string()).optional(),
    })
  ),
});

function classifyOsmTags(tags: Record<string, string>): {
  category: ActivityCategory;
  subcategory: string;
  indoor: boolean;
} {
  const amenity = tags.amenity;
  const leisure = tags.leisure;
  const tourism = tags.tourism;
  const shop = tags.shop;
  const natural = tags.natural;
  const route = tags.route;

  if (leisure === 'park') {
    return { category: 'nature', subcategory: 'park', indoor: false };
  }
  if (leisure === 'playground') {
    return { category: 'outdoor', subcategory: 'playground', indoor: false };
  }
  if (leisure === 'fitness_centre' || leisure === 'sports_centre') {
    return { category: 'sport', subcategory: 'gym', indoor: true };
  }
  if (leisure === 'swimming_pool') {
    return { category: 'water', subcategory: 'swimming_pool', indoor: false };
  }
  if (natural === 'beach') {
    return { category: 'water', subcategory: 'beach', indoor: false };
  }
  if (tourism === 'museum' || tourism === 'gallery') {
    return { category: 'culture', subcategory: 'museum', indoor: true };
  }
  if (tourism === 'viewpoint') {
    return { category: 'nature', subcategory: 'viewpoint', indoor: false };
  }
  if (route === 'hiking') {
    return { category: 'outdoor', subcategory: 'hiking_trail', indoor: false };
  }
  if (amenity === 'cafe') {
    return { category: 'food', subcategory: 'cafe', indoor: true };
  }
  if (amenity === 'restaurant') {
    return { category: 'food', subcategory: 'restaurant', indoor: true };
  }
  if (amenity === 'cinema') {
    return { category: 'indoor', subcategory: 'cinema', indoor: true };
  }
  if (amenity === 'library') {
    return { category: 'indoor', subcategory: 'library', indoor: true };
  }
  if (shop === 'mall') {
    return { category: 'indoor', subcategory: 'shopping_mall', indoor: true };
  }

  return { category: 'outdoor', subcategory: 'park', indoor: false };
}

export async function fetchNearbyPOIs(
  center: Coordinates,
  radiusMeters = 3000,
  limit = 40
): Promise<{ pois: POI[]; isMock: boolean }> {
  const query = `
    [out:json][timeout:8];
    (
      node["amenity"~"^(cafe|restaurant|cinema|library)$"](around:${radiusMeters},${center.lat},${center.lon});
      node["leisure"~"^(park|playground|fitness_centre|swimming_pool)$"](around:${radiusMeters},${center.lat},${center.lon});
      node["tourism"~"^(museum|viewpoint)$"](around:${radiusMeters},${center.lat},${center.lon});
      node["natural"="beach"](around:${radiusMeters},${center.lat},${center.lon});
      node["shop"="mall"](around:${radiusMeters},${center.lat},${center.lon});
      way["leisure"="park"](around:${radiusMeters},${center.lat},${center.lon});
    );
    out center ${limit};
  `;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { pois: getMockPOIs(center), isMock: true };
    }

    const parsed = OverpassResponseSchema.parse(await res.json());
    const pois: POI[] = [];
    const seenNames = new Set<string>();

    for (const el of parsed.elements) {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      const tags = el.tags ?? {};
      const name = tags.name?.trim();
      if (!lat || !lon || !name || seenNames.has(name)) continue;

      seenNames.add(name);
      const { category, subcategory, indoor } = classifyOsmTags(tags);
      const coordinates = { lat, lon };

      pois.push({
        id: `osm-${el.type}-${el.id}`,
        name,
        category,
        subcategory,
        coordinates,
        distance: calculateDistance(center, coordinates),
        indoor,
        tags,
      });
    }

    if (pois.length < 4) {
      return { pois: getMockPOIs(center), isMock: true };
    }

    return {
      pois: pois.sort((a, b) => a.distance - b.distance).slice(0, limit),
      isMock: false,
    };
  } catch {
    // Overpass erişilemezse veya zaman aşımına uğrarsa mock POI'lere düş
    return { pois: getMockPOIs(center), isMock: true };
  }
}
