import { useCallback, useEffect, useState } from 'react';
import { clearDataCache, readStorage, resetAllStorage, writeStorage } from '../services/cache.js';
import { DEFAULT_CITY } from '../services/weatherService.js';

const SETTINGS_KEY = 'settings';
const ONBOARDING_KEY = 'onboarding_done';

const DEFAULT_SETTINGS = {
  theme: 'system', // 'light' | 'dark' | 'system'
  unit: 'C', // 'C' | 'F'
  clock24h: false,
  city: DEFAULT_CITY,
  manualCity: DEFAULT_CITY,
  useLocation: false,
  locationDenied: false,
  newsLang: 'en', // 'en' | 'ur'
};

function loadInitialSettings() {
  const stored = readStorage(SETTINGS_KEY, null);
  if (!stored || typeof stored !== 'object') {
    return DEFAULT_SETTINGS;
  }
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    city: stored.city?.lat !== undefined ? stored.city : DEFAULT_CITY,
    manualCity: stored.manualCity?.lat !== undefined ? stored.manualCity : stored.city?.id !== 'gps' && stored.city?.lat !== undefined ? stored.city : DEFAULT_CITY,
  };
}

export function useSettings() {
  const [settings, setSettings] = useState(loadInitialSettings);
  const [onboardingDone, setOnboardingDone] = useState(() => Boolean(readStorage(ONBOARDING_KEY, false)));
  const [locating, setLocating] = useState(false);

  // Sync theme to documentElement.classList
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
      writeStorage(SETTINGS_KEY, next);
      return next;
    });
  }, []);

  const selectCity = useCallback(
    (city) => {
      updateSettings({
        city,
        manualCity: city,
        useLocation: false,
      });
    },
    [updateSettings],
  );

  const requestLocation = useCallback(() => {
    return new Promise((resolve) => {
      if (settings.locationDenied) {
        resolve({ ok: false, reason: 'previously_denied' });
        return;
      }

      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        updateSettings({ useLocation: false, locationDenied: true });
        resolve({ ok: false, reason: 'unsupported' });
        return;
      }

      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocating(false);
          const gpsCity = {
            id: 'gps',
            name: 'Current location',
            region: 'GPS',
            lat: Number(pos.coords.latitude.toFixed(4)),
            lon: Number(pos.coords.longitude.toFixed(4)),
          };
          updateSettings((prev) => ({
            ...prev,
            city: gpsCity,
            useLocation: true,
            locationDenied: false,
          }));
          resolve({ ok: true, city: gpsCity });
        },
        () => {
          setLocating(false);
          updateSettings((prev) => ({
            ...prev,
            city: prev.manualCity || DEFAULT_CITY,
            useLocation: false,
            locationDenied: true,
          }));
          resolve({ ok: false, reason: 'denied' });
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 15 * 60 * 1000,
        },
      );
    });
  }, [settings.locationDenied, updateSettings]);

  const toggleLocation = useCallback(
    async (enable) => {
      if (!enable) {
        updateSettings((prev) => ({
          ...prev,
          useLocation: false,
          city: prev.manualCity || DEFAULT_CITY,
        }));
        return { ok: true };
      }
      return requestLocation();
    },
    [requestLocation, updateSettings],
  );

  const completeOnboarding = useCallback(() => {
    writeStorage(ONBOARDING_KEY, true);
    setOnboardingDone(true);
  }, []);

  const clearCache = useCallback(() => {
    clearDataCache();
  }, []);

  const resetApp = useCallback(() => {
    resetAllStorage();
    setSettings(DEFAULT_SETTINGS);
    setOnboardingDone(false);
  }, []);

  return {
    settings,
    onboardingDone,
    locating,
    updateSettings,
    selectCity,
    requestLocation,
    toggleLocation,
    completeOnboarding,
    clearCache,
    resetApp,
  };
}
