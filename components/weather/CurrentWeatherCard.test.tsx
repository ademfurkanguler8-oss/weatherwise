import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { CurrentWeather } from '@/types';
import { CurrentWeatherCard } from './CurrentWeatherCard';

const sampleWeather: CurrentWeather = {
  temp: 24,
  feelsLike: 25,
  condition: 'clear',
  description: 'Açık ve güneşli',
  icon: '01d',
  humidity: 45,
  windSpeed: 14,
  windDeg: 180,
  pressure: 1016,
  visibility: 10000,
  uvIndex: 6,
  sunrise: Date.now() - 3600000,
  sunset: Date.now() + 3600000,
  aqi: 32,
  aqiLevel: 1,
  updatedAt: Date.now(),
};

describe('CurrentWeatherCard', () => {
  it('renders city name, temperature, and AQI badge', () => {
    render(
      <CurrentWeatherCard
        weather={sampleWeather}
        cityName="İstanbul"
        unit="C"
        locale="tr"
        isLoading={false}
        isError={false}
        onRefresh={vi.fn()}
      />
    );

    expect(screen.getByText('İstanbul')).toBeInTheDocument();
    expect(screen.getByText('24°C')).toBeInTheDocument();
    expect(screen.getByText(/İyi/)).toBeInTheDocument();
  });

  it('calls onRefresh when retry button is clicked in error state', () => {
    const onRefresh = vi.fn();
    render(
      <CurrentWeatherCard
        cityName="İstanbul"
        unit="C"
        locale="tr"
        isLoading={false}
        isError={true}
        onRefresh={onRefresh}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Tekrar Dene/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
