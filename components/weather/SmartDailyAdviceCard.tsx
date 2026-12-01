'use client';

import { Umbrella, Shirt, Car, Footprints, Sun, Sparkles, Clock, Wind, Coffee, ShieldAlert } from 'lucide-react';
import { CurrentWeather, HourlyForecast, Locale, TemperatureUnit } from '@/types';

interface SmartDailyAdviceCardProps {
  weather?: CurrentWeather;
  hourly?: HourlyForecast[];
  unit: TemperatureUnit;
  locale: Locale;
}

interface AdviceBadge {
  label: string;
  status: string;
  tone: 'good' | 'warn' | 'bad';
  icon: React.ReactNode;
}

export function SmartDailyAdviceCard({
  weather,
  hourly,
  locale,
}: SmartDailyAdviceCardProps) {
  if (!weather) {
    return (
      <div className="h-52 animate-pulse rounded-2xl border border-slate-200/60 bg-white/60 p-5 backdrop-blur-md dark:border-slate-800/60 dark:bg-slate-900/60" />
    );
  }

  const isTr = locale === 'tr';
  const temp = weather.temp;
  const feels = weather.feelsLike;
  const wind = weather.windSpeed;
  const uv = weather.uvIndex ?? 0;
  const aqi = weather.aqi ?? 25;

  const next12h = (hourly || []).slice(0, 5);
  const maxPop = next12h.reduce((max, h) => Math.max(max, h.pop || 0), 0);
  const isRainingNow =
    weather.condition === 'rain' ||
    weather.condition === 'drizzle' ||
    weather.condition === 'thunderstorm';
  const willRainSoon = isRainingNow || maxPop >= 40;

  // En iyi dışarı çıkma saati (en düşük yağış + ideal sıcaklık)
  const bestHour = next12h.reduce<HourlyForecast | null>((best, curr) => {
    if (!best) return curr;
    const bestScore = (100 - (best.pop || 0)) - Math.abs(best.temp - 20);
    const currScore = (100 - (curr.pop || 0)) - Math.abs(curr.temp - 20);
    return currScore > bestScore ? curr : best;
  }, null);

  const bestHourLabel = bestHour
    ? new Date(bestHour.time * 1000).toLocaleTimeString(isTr ? 'tr-TR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  // Günün Konfor Skoru (0 - 100)
  let comfortScore = 100;
  comfortScore -= Math.min(40, Math.abs(feels - 21) * 2.2);
  if (isRainingNow) comfortScore -= 25;
  else if (maxPop >= 50) comfortScore -= 15;
  if (wind > 25) comfortScore -= Math.min(20, (wind - 25) * 0.8);
  if (aqi > 75) comfortScore -= 15;
  comfortScore = Math.max(15, Math.min(99, Math.round(comfortScore)));

  // Kıyafet Tavsiyesi
  let outfitTitle = '';
  let outfitDetail = '';

  if (feels <= 5) {
    outfitTitle = isTr ? 'Kalın Kışlık Giyim' : 'Heavy Winter Wear';
    outfitDetail = isTr
      ? 'Kalın mont, kazak ve atkı/bere önerilir.'
      : 'Wear a heavy coat, sweater, and scarf.';
  } else if (feels <= 13) {
    outfitTitle = isTr ? 'Mont veya Kalın Ceket' : 'Coat or Warm Jacket';
    outfitDetail = isTr
      ? 'Katmanlı giyinmek gün içindeki ısı farkına karşı iyi olur.'
      : 'Layering works best for temperature changes.';
  } else if (feels <= 20) {
    outfitTitle = isTr ? 'Hafif Ceket / Hırka' : 'Light Jacket / Cardigan';
    outfitDetail = isTr
      ? 'Serin esintilere karşı ince bir üstlük yeterli.'
      : 'A light layer is enough for mild breezes.';
  } else if (feels <= 27) {
    outfitTitle = isTr ? 'Tişört & Rahat Kıyafet' : 'T-Shirt & Casual';
    outfitDetail = isTr
      ? 'Nefes alan pamuklu kıyafetler tercih edebilirsin.'
      : 'Breathable cotton clothing is ideal.';
  } else {
    outfitTitle = isTr ? 'İnce & Açık Renkli Giyim' : 'Light & Cool Clothing';
    outfitDetail = isTr
      ? 'Sıcak hava nedeniyle bol su içmeyi unutma.'
      : 'Stay hydrated and wear light colors.';
  }

  // AI Doğal Dil Özeti
  const rainHour = next12h.find((h) => (h.pop || 0) >= 45);
  const rainHourStr = rainHour
    ? new Date(rainHour.time * 1000).toLocaleTimeString(isTr ? 'tr-TR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const aiSummary = isTr
    ? `Şu an ${Math.round(temp)}°C (hissedilen ${Math.round(feels)}°C). ${
        wind >= 25 ? `Rüzgâr ${Math.round(wind)} km/h ile sert esiyor. ` : ''
      }${
        isRainingNow
          ? 'Şu an yağış var, kapalı mekân planları daha konforlu olur.'
          : rainHourStr
          ? `Saat ${rainHourStr} civarı yağış ihtimali %${rainHour?.pop} seviyesine çıkıyor, şemsiyeni hazır tut.`
          : 'Önümüzdeki saatlerde yağış beklenmiyor, dışarı planları için uygun bir gün.'
      }`
    : `Currently ${Math.round(temp)}°C (feels like ${Math.round(feels)}°C). ${
        wind >= 25 ? `Breezy winds at ${Math.round(wind)} km/h. ` : ''
      }${
        isRainingNow
          ? 'Rainy right now—indoor plans are more comfortable.'
          : rainHourStr
          ? `Rain chance rises to ${rainHour?.pop}% around ${rainHourStr}, keep an umbrella handy.`
          : 'No rain expected in the coming hours—great for outdoor plans.'
      }`;

  const badges: AdviceBadge[] = [
    {
      label: isTr ? 'Şemsiye' : 'Umbrella',
      status: willRainSoon
        ? isTr ? 'Yanına Al' : 'Take One'
        : isTr ? 'Gerek Yok' : 'Not Needed',
      tone: willRainSoon ? 'warn' : 'good',
      icon: <Umbrella className="h-4 w-4" />,
    },
    {
      label: isTr ? 'Dışarıda Spor' : 'Outdoor Sport',
      status:
        weather.condition === 'thunderstorm' || aqi > 100
          ? isTr ? 'İç Mekân' : 'Go Indoor'
          : isRainingNow || temp < 2 || wind > 40
          ? isTr ? 'Dikkatli' : 'Caution'
          : isTr ? 'Çok Uygun' : 'Ideal',
      tone:
        weather.condition === 'thunderstorm' || aqi > 100
          ? 'bad'
          : isRainingNow || temp < 2 || wind > 40
          ? 'warn'
          : 'good',
      icon: <Footprints className="h-4 w-4" />,
    },
    {
      label: isTr ? 'Araba Yıkama' : 'Car Wash',
      status: willRainSoon
        ? isTr ? 'Bekle (Yağış)' : 'Wait (Rain)'
        : isTr ? 'Uygun Gün' : 'Good Day',
      tone: willRainSoon ? 'bad' : 'good',
      icon: <Car className="h-4 w-4" />,
    },
    {
      label: isTr ? 'UV / Güneş' : 'UV / Sun',
      status:
        uv >= 6
          ? isTr ? 'Krem Sür' : 'Sunscreen'
          : uv >= 3
          ? isTr ? 'Orta UV' : 'Moderate'
          : isTr ? 'Düşük UV' : 'Low UV',
      tone: uv >= 6 ? 'warn' : 'good',
      icon: <Sun className="h-4 w-4" />,
    },
  ];

  const toneClass = {
    good: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    warn: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    bad: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  };

  return (
    <section
      aria-label={isTr ? 'Akıllı Günlük Tavsiye' : 'Smart Daily Advice'}
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/75"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              {isTr ? 'Akıllı Günlük Asistan' : 'Smart Daily Assistant'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {bestHourLabel && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
                <Clock className="h-3 w-3" />
                {isTr ? `En iyi: ${bestHourLabel}` : `Best: ${bestHourLabel}`}
              </span>
            )}
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {isTr ? `Konfor: ${comfortScore}/100` : `Comfort: ${comfortScore}/100`}
            </span>
          </div>
        </div>

        {/* AI Doğal Dil Özeti */}
        <p className="mb-3 rounded-xl border border-sky-500/20 bg-sky-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-100">
          {aiSummary}
        </p>

        {/* Kıyafet Önerisi */}
        <div className="mb-3 flex items-start gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-800/70 dark:bg-slate-800/50">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400">
            <Shirt className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {outfitTitle}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {outfitDetail}
            </p>
          </div>
        </div>

        {/* Konfor Skoru Çubuğu + Ekstra Pratik İpuçları */}
        <div className="mb-3 space-y-2.5 rounded-xl border border-slate-200/60 bg-slate-50/50 p-3 dark:border-slate-800/60 dark:bg-slate-800/35">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isTr ? 'Dış Mekân Konfor Endeksi' : 'Outdoor Comfort Index'}
            </span>
            <span className="font-bold text-sky-600 dark:text-sky-400">
              {comfortScore}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-sky-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${comfortScore}%` }}
            />
          </div>
          <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <Wind className="h-3.5 w-3.5 text-sky-400" />
              <span>
                {isTr
                  ? aqi <= 50 ? 'Havalandırma: İdeal' : 'Havalandırma: Kısa'
                  : aqi <= 50 ? 'Ventilation: Ideal' : 'Ventilation: Brief'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              <span>
                {isTr
                  ? isRainingNow ? 'Sürüş: Kaygan Zemin' : 'Sürüş: Normal'
                  : isRainingNow ? 'Driving: Wet Roads' : 'Driving: Clear'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <Coffee className="h-3.5 w-3.5 text-rose-400" />
              <span>
                {isTr
                  ? feels < 15 ? 'Öneri: Sıcak İçecek' : 'Öneri: Açık Hava'
                  : feels < 15 ? 'Tip: Warm Drink' : 'Tip: Go Outside'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Pratik Durum Kartı */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {badges.map((b) => (
          <div
            key={b.label}
            className={`flex flex-col gap-1 rounded-xl border p-2.5 ${toneClass[b.tone]}`}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium opacity-85">
              {b.icon}
              <span>{b.label}</span>
            </div>
            <span className="text-xs font-bold">{b.status}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
