# WeatherWise — Hava Durumu + Harita + Akıllı Aktivite Öneri Sistemi

WeatherWise; kullanıcının konumuna veya seçtiği şehre göre anlık hava durumu ve 7 günlük tahmin sunan, Leaflet haritası üzerinde hava katmanları ve yakındaki aktivite noktalarını (POI) gösteren, hava koşullarına göre puanlanmış aktivite önerileri üreten PWA destekli bir Next.js uygulamasıdır.

## Özellikler

- **Konum & Şehir Arama:** Tarayıcı Geolocation API ile konum alma, 300ms debounce'lu şehir arama (autocomplete), varsayılan İstanbul ve son konumun `localStorage` kalıcılığı.
- **Anlık Hava & Tahmin:** Sıcaklık, hissedilen sıcaklık, nem, rüzgâr hızı/yönü, basınç, görüş mesafesi, gün doğumu/batımı, renk kodlu AQI rozeti, Recharts ile 24 saatlik sıcaklık grafiği ve 7 günlük tahmin.
- **İnteraktif Harita (Leaflet + OpenStreetMap):** Hava katmanları (Sıcaklık, Yağış, Rüzgâr, Bulut, Basınç), kategori renkli POI işaretçileri, Google Maps yol tarifi bağlantısı, harita sürüklendiğinde "Bu bölgede ara" ve zoom'a bağlı POI yoğunluğu.
- **Akıllı Aktivite Öneri Motoru:** Hava uygunluk matrisi, mesafe, AQI, kullanıcı favori kategorileri ve günün saatine göre 0-100 puanlama; fırtına, yağmur+AQI, kar, yüksek UV ve şiddetli rüzgâr kuralları.
- **Kişiselleştirme & PWA:** Favoriler, Açık/Koyu/Sistem tema, °C/°F birim, TR/EN dil desteği, çevrimdışı önbellek ve Service Worker.

## Kurulum

```bash
npm install
```

### Ortam Değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayın:

```bash
cp .env.example .env.local
```

- `OPENWEATHER_API_KEY`: [OpenWeatherMap](https://openweathermap.org/api) üzerinden ücretsiz hesap açarak alabilirsiniz.
- **Not:** `OPENWEATHER_API_KEY` tanımlı değilse uygulama otomatik olarak deterministik **Demo/Mock Data** ile sorunsuz çalışır. Overpass API (OpenStreetMap POI) ve harita katmanları API anahtarı gerektirmez.

## Geliştirme & Test

```bash
# Geliştirme sunucusu
npm run dev

# Unit & bileşen testleri (Vitest)
npm test

# Production build
npm run build
```

## Mimari Özet

```text
app/
  api/               # API anahtarını gizleyen Next.js Route Handler'ları (Zod + rate limit)
  manifest.ts        # PWA Web App Manifest
  page.tsx           # Ana sayfa (2 sütunlu responsive düzen)
components/
  weather/           # Anlık hava kartı, saatlik Recharts grafik, 7 günlük tahmin, AQI rozeti
  map/               # Dynamic SSR-off Leaflet haritası ve katman seçici
  activities/        # Öneri kartları, filtreler, favori yönetimi
  layout/            # Header, debounced arama çubuğu, tema/birim/dil seçici
lib/
  api/               # OpenWeatherMap, Overpass ve mock data istemcileri
  recommendation/    # Uygunluk matrisi ve puanlama motoru
  store/             # Zustand kalıcı tercih ve favori store'ları
  hooks/             # TanStack Query ve Geolocation hook'ları
```
