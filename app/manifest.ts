import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WeatherWise — Hava Durumu & Aktivite Rehberi',
    short_name: 'WeatherWise',
    description:
      'Konumunuza göre anlık hava durumu, harita katmanları ve akıllı aktivite önerileri.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#0284c7',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
