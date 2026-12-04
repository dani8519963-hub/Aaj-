export const CACHE_PREFIX = 'aaj:v1:';

function fullKey(key) {
  return key.startsWith(CACHE_PREFIX) ? key : `${CACHE_PREFIX}${key}`;
}

export function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(fullKey(key));
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(fullKey(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(fullKey(key));
  } catch {
    // Ignore storage errors
  }
}

export function getCached(key, ttlMs, now = Date.now()) {
  const entry = readStorage(key, null);
  if (!entry || typeof entry !== 'object' || !('data' in entry)) {
    return null;
  }
  const timestamp = typeof entry.timestamp === 'number' ? entry.timestamp : 0;
  const age = now - timestamp;
  return {
    data: entry.data,
    timestamp,
    isStale: ttlMs > 0 ? age >= ttlMs : false,
  };
}

export function setCached(key, data, now = Date.now()) {
  return writeStorage(key, {
    data,
    timestamp: now,
  });
}

export function getProviderCooldown(provider, now = Date.now()) {
  const entry = readStorage(`cooldown:${provider}`, null);
  if (!entry || typeof entry.until !== 'number') {
    return { active: false, until: 0, status: null };
  }
  if (now >= entry.until) {
    removeStorage(`cooldown:${provider}`);
    return { active: false, until: 0, status: null };
  }
  return {
    active: true,
    until: entry.until,
    status: entry.status || 429,
  };
}

export function setProviderCooldown(provider, durationMs = 60 * 60 * 1000, status = 429, now = Date.now()) {
  writeStorage(`cooldown:${provider}`, {
    until: now + durationMs,
    status,
  });
}

export function clearDataCache() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (
        k &&
        (k.startsWith(`${CACHE_PREFIX}weather:`) ||
          k.startsWith(`${CACHE_PREFIX}news:`) ||
          k.startsWith(`${CACHE_PREFIX}cooldown:`))
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}

export function resetAllStorage() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
}
