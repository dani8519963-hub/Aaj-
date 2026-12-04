import { useCallback, useEffect, useRef, useState } from 'react';
import { getCachedWeather, getWeather, WEATHER_TTL_MS } from '../services/weatherService.js';
import { useOnline } from './useOnline.js';

export function useWeather(city) {
  const { isOnline, isVisible } = useOnline();
  const lat = city?.lat;
  const lon = city?.lon;

  const [state, setState] = useState(() => {
    const cached = lat !== undefined && lon !== undefined ? getCachedWeather(lat, lon) : null;
    return {
      weather: cached?.data || null,
      updatedAt: cached?.timestamp || null,
      isLoading: !cached,
      isRefreshing: false,
      error: null,
      rateLimited: false,
    };
  });

  const prevCityKeyRef = useRef('');
  const wasOfflineRef = useRef(!isOnline);

  const loadWeather = useCallback(
    async (force = false) => {
      if (lat === undefined || lon === undefined) return;
      const cached = getCachedWeather(lat, lon);

      if (!force && cached && !cached.isStale) {
        setState({
          weather: cached.data,
          updatedAt: cached.timestamp,
          isLoading: false,
          isRefreshing: false,
          error: null,
          rateLimited: false,
        });
        return;
      }

      if (!isOnline) {
        setState({
          weather: cached?.data || null,
          updatedAt: cached?.timestamp || null,
          isLoading: false,
          isRefreshing: false,
          error: cached ? null : new Error('You are offline.'),
          rateLimited: false,
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        weather: cached?.data || prev.weather,
        updatedAt: cached?.timestamp || prev.updatedAt,
        isLoading: !cached && !prev.weather,
        isRefreshing: Boolean(cached || prev.weather),
        error: null,
      }));

      const result = await getWeather({ lat, lon, force });
      setState({
        weather: result.weather,
        updatedAt: result.timestamp,
        isLoading: false,
        isRefreshing: false,
        error: result.error,
        rateLimited: result.rateLimited,
      });
    },
    [isOnline, lat, lon],
  );

  // Sync cache immediately when city changes and fetch if stale
  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    const key = `${lat}:${lon}`;
    const cityChanged = prevCityKeyRef.current !== key;
    prevCityKeyRef.current = key;

    const cached = getCachedWeather(lat, lon);
    if (cityChanged) {
      setState({
        weather: cached?.data || null,
        updatedAt: cached?.timestamp || null,
        isLoading: !cached,
        isRefreshing: false,
        error: null,
        rateLimited: false,
      });
    }

    if (isVisible && (!cached || cached.isStale)) {
      loadWeather(false);
    }
  }, [isVisible, lat, loadWeather, lon]);

  // Refresh stale data when coming back online
  useEffect(() => {
    if (wasOfflineRef.current && isOnline && isVisible) {
      const cached = lat !== undefined && lon !== undefined ? getCachedWeather(lat, lon) : null;
      if (!cached || cached.isStale) {
        loadWeather(false);
      }
    }
    wasOfflineRef.current = !isOnline;
  }, [isOnline, isVisible, lat, loadWeather, lon]);

  // Periodic stale check while app is visible
  useEffect(() => {
    if (!isVisible || !isOnline) return undefined;
    const timer = setInterval(() => {
      if (lat === undefined || lon === undefined) return;
      const cached = getCachedWeather(lat, lon);
      if (!cached || Date.now() - cached.timestamp >= WEATHER_TTL_MS) {
        loadWeather(false);
      }
    }, 60 * 1000);

    return () => clearInterval(timer);
  }, [isOnline, isVisible, lat, loadWeather, lon]);

  const refresh = useCallback(() => loadWeather(true), [loadWeather]);

  return {
    ...state,
    refresh,
  };
}
