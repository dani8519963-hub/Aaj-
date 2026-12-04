import { getProviderCooldown, setProviderCooldown } from './cache.js';

const RETRY_DELAYS_MS = [2000, 4000, 8000];
const DEFAULT_TIMEOUT_MS = 10000;
const COOLDOWN_MS = 60 * 60 * 1000; // 1 hour

const inFlightRequests = new Map();

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', isRateLimited = false, isOffline = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isRateLimited = isRateLimited;
    this.isOffline = isOffline;
  }
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      cleanup();
      reject(new DOMException('Aborted', 'AbortError'));
    }

    function cleanup() {
      signal?.removeEventListener('abort', onAbort);
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function normalizeHttpError(status) {
  if (status === 429) {
    return new ApiError('Request limit reached. Paused for 1 hour.', {
      status,
      code: 'RATE_LIMITED',
      isRateLimited: true,
    });
  }
  if (status === 403) {
    return new ApiError('Access denied or quota reached. Paused for 1 hour.', {
      status,
      code: 'FORBIDDEN',
      isRateLimited: true,
    });
  }
  if (status === 401) {
    return new ApiError('Invalid API key.', {
      status,
      code: 'UNAUTHORIZED',
    });
  }
  if (status >= 500) {
    return new ApiError('Service is temporarily unavailable.', {
      status,
      code: 'SERVER_ERROR',
    });
  }
  return new ApiError(`Request failed (${status}).`, {
    status,
    code: 'HTTP_ERROR',
  });
}

function shouldRetryError(err) {
  if (err?.name === 'AbortError') return false;
  if (err instanceof ApiError) {
    if (err.isOffline) return false;
    if (err.status >= 400 && err.status < 500) return false;
  }
  return true;
}

async function executeFetch(url, { timeoutMs, signal, provider }) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError('You are offline.', {
      code: 'OFFLINE',
      isOffline: true,
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      if ((response.status === 429 || response.status === 403) && provider) {
        setProviderCooldown(provider, COOLDOWN_MS, response.status);
      }
      throw normalizeHttpError(response.status);
    }

    return await response.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    if (err?.name === 'AbortError') {
      throw new ApiError('Request timed out.', { code: 'TIMEOUT' });
    }
    throw new ApiError('Could not connect to service.', { code: 'NETWORK_ERROR' });
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function apiGet(
  url,
  {
    provider = null,
    dedupeKey = null,
    retries = 3,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal = null,
  } = {},
) {
  if (provider) {
    const cooldown = getProviderCooldown(provider);
    if (cooldown.active) {
      throw new ApiError('Requests to this service are temporarily paused.', {
        status: cooldown.status || 429,
        code: 'COOLDOWN',
        isRateLimited: true,
      });
    }
  }

  const key = dedupeKey || url;
  if (!signal && inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const run = async () => {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await executeFetch(url, { timeoutMs, signal, provider });
      } catch (err) {
        lastError = err;
        if (attempt >= retries || !shouldRetryError(err)) {
          throw err;
        }
        const delayMs = RETRY_DELAYS_MS[attempt] ?? RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
        await wait(delayMs, signal);
      }
    }
    throw lastError;
  };

  const promise = run().finally(() => {
    if (!signal) {
      inFlightRequests.delete(key);
    }
  });

  if (!signal) {
    inFlightRequests.set(key, promise);
  }

  return promise;
}
