import { apiGet } from './apiClient.js';
import { getCached, getProviderCooldown, setCached } from './cache.js';

export const WEATHER_TTL_MS = 15 * 60 * 1000; // 15 minutes

export const PAKISTAN_CITIES = [
  { id: 'islamabad', name: 'Islamabad', region: 'ICT', lat: 33.6844, lon: 73.0479 },
  { id: 'lahore', name: 'Lahore', region: 'Punjab', lat: 31.5204, lon: 74.3587 },
  { id: 'karachi', name: 'Karachi', region: 'Sindh', lat: 24.8607, lon: 67.0011 },
  { id: 'faisalabad', name: 'Faisalabad', region: 'Punjab', lat: 31.4504, lon: 73.135 },
  { id: 'peshawar', name: 'Peshawar', region: 'KP', lat: 34.0151, lon: 71.5249 },
  { id: 'quetta', name: 'Quetta', region: 'Balochistan', lat: 30.1798, lon: 66.975 },
  { id: 'multan', name: 'Multan', region: 'Punjab', lat: 30.1575, lon: 71.5249 },
  { id: 'rawalpindi', name: 'Rawalpindi', region: 'Punjab', lat: 33.5651, lon: 73.0169 },
];

export const DEFAULT_CITY = PAKISTAN_CITIES[1]; // Lahore (31.5204, 74.3587)

export function getWeatherCacheKey(lat, lon) {
  return `weather:${Number(lat).toFixed(2)}:${Number(lon).toFixed(2)}`;
}

export function getCachedWeather(lat, lon) {
  return getCached(getWeatherCacheKey(lat, lon), WEATHER_TTL_MS);
}

function normalizeWeatherPayload(payload) {
  const current = payload?.current || {};
  const daily = payload?.daily || {};

  const forecast = [];
  const dates = Array.isArray(daily.time) ? daily.time : [];
  for (let i = 0; i < Math.min(5, dates.length); i++) {
    forecast.push({
      date: dates[i],
      weatherCode: daily.weather_code?.[i] ?? 0,
      maxC: daily.temperature_2m_max?.[i] ?? null,
      minC: daily.temperature_2m_min?.[i] ?? null,
    });
  }

  return {
    current: {
      tempC: current.temperature_2m ?? null,
      feelsLikeC: current.apparent_temperature ?? null,
      humidity: current.relative_humidity_2m ?? null,
      windKmh: current.wind_speed_10m ?? null,
      weatherCode: current.weather_code ?? 0,
      isDay: current.is_day === 1,
    },
    forecast,
  };
}

export async function getWeather({ lat, lon, force = false }) {
  const cacheKey = getWeatherCacheKey(lat, lon);
  const cached = getCachedWeather(lat, lon);

  if (!force && cached && !cached.isStale) {
    return {
      weather: cached.data,
      timestamp: cached.timestamp,
      fromCache: true,
      error: null,
      rateLimited: false,
    };
  }

  const cooldown = getProviderCooldown('weather');
  if (cooldown.active) {
    return {
      weather: cached?.data || null,
      timestamp: cached?.timestamp || null,
      fromCache: Boolean(cached),
      error: new Error('Weather updates are paused temporarily due to rate limits.'),
      rateLimited: true,
    };
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    forecast_days: '5',
    timezone: 'Asia/Karachi',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

  try {
    const raw = await apiGet(url, {
      provider: 'weather',
      dedupeKey: cacheKey,
      retries: 3,
    });
    const normalized = normalizeWeatherPayload(raw);
    const now = Date.now();
    setCached(cacheKey, normalized, now);

    return {
      weather: normalized,
      timestamp: now,
      fromCache: false,
      error: null,
      rateLimited: false,
    };
  } catch (error) {
    return {
      weather: cached?.data || null,
      timestamp: cached?.timestamp || null,
      fromCache: Boolean(cached),
      error,
      rateLimited: Boolean(error?.isRateLimited),
    };
  }
}

export async function searchPakistanCities(query, { signal } = {}) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
    countryCode: 'PK',
  });

  const url = `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`;
  const raw = await apiGet(url, {
    provider: 'weather',
    retries: 0,
    timeoutMs: 8000,
    signal,
  });

  if (!Array.isArray(raw?.results)) return [];

  return raw.results.map((item) => ({
    id: `geo-${item.id}`,
    name: item.name,
    region: item.admin1 || 'Pakistan',
    lat: item.latitude,
    lon: item.longitude,
  }));
}
