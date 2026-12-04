import { apiGet } from './apiClient.js';
import { getCached, getProviderCooldown, setCached } from './cache.js';

export const NEWS_TTL_MS = 30 * 60 * 1000; // 30 minutes

export const NEWS_CATEGORIES = [
  { id: 'general', label: 'General', urLabel: 'اہم خبریں' },
  { id: 'business', label: 'Business', urLabel: 'کاروبار' },
  { id: 'sports', label: 'Sports', urLabel: 'کھیل' },
  { id: 'technology', label: 'Technology', urLabel: 'ٹیکنالوجی' },
  { id: 'health', label: 'Health', urLabel: 'صحت' },
  { id: 'world', label: 'World', urLabel: 'دنیا' },
];

export function getNewsCacheKey(category = 'general', lang = 'en') {
  const scope = category === 'world' ? 'world' : 'pk';
  return `news:${scope}:${category}:${lang}`;
}

export function getCachedNews({ category = 'general', lang = 'en' }) {
  return getCached(getNewsCacheKey(category, lang), NEWS_TTL_MS);
}

function normalizeArticles(rawArticles) {
  if (!Array.isArray(rawArticles)) return [];

  const seenUrls = new Set();
  const seenTitles = new Set();

  const sorted = [...rawArticles].sort((a, b) => {
    const tA = Date.parse(a?.publishedAt || '') || 0;
    const tB = Date.parse(b?.publishedAt || '') || 0;
    return tB - tA;
  });

  const clean = [];
  for (const item of sorted) {
    const title = (item?.title || '').trim();
    const url = (item?.url || '').trim();
    if (!title || !url) continue;

    const normTitle = title.toLowerCase().replace(/\s+/g, ' ');
    if (seenUrls.has(url) || seenTitles.has(normTitle)) continue;

    seenUrls.add(url);
    seenTitles.add(normTitle);

    clean.push({
      id: url,
      title,
      description: (item?.description || '').trim(),
      url,
      image: item?.image || '',
      publishedAt: item?.publishedAt || '',
      source: item?.source?.name || 'News',
    });

    if (clean.length >= 10) break;
  }

  return clean;
}

export async function getNews({ category = 'general', lang = 'en', force = false } = {}) {
  const cacheKey = getNewsCacheKey(category, lang);
  const cached = getCachedNews({ category, lang });

  if (!force && cached && !cached.isStale) {
    return {
      articles: cached.data,
      timestamp: cached.timestamp,
      fromCache: true,
      missingKey: false,
      rateLimited: false,
      error: null,
    };
  }

  const apiKey = (import.meta.env.VITE_GNEWS_KEY || '').trim();
  if (!apiKey || apiKey === 'YOUR_GNEWS_API_KEY') {
    return {
      articles: cached?.data || [],
      timestamp: cached?.timestamp || null,
      fromCache: Boolean(cached),
      missingKey: true,
      rateLimited: false,
      error: null,
    };
  }

  const cooldown = getProviderCooldown('news');
  if (cooldown.active) {
    return {
      articles: cached?.data || [],
      timestamp: cached?.timestamp || null,
      fromCache: Boolean(cached),
      missingKey: false,
      rateLimited: true,
      error: new Error('News requests are paused for 1 hour after hitting the API limit.'),
    };
  }

  const params = new URLSearchParams({
    category,
    lang,
    max: '10',
    apikey: apiKey,
  });

  if (category !== 'world') {
    params.set('country', 'pk');
  }

  const url = `https://gnews.io/api/v4/top-headlines?${params.toString()}`;

  try {
    const raw = await apiGet(url, {
      provider: 'news',
      dedupeKey: cacheKey,
      retries: 3,
    });

    const articles = normalizeArticles(raw?.articles);
    const now = Date.now();
    setCached(cacheKey, articles, now);

    return {
      articles,
      timestamp: now,
      fromCache: false,
      missingKey: false,
      rateLimited: false,
      error: null,
    };
  } catch (error) {
    return {
      articles: cached?.data || [],
      timestamp: cached?.timestamp || null,
      fromCache: Boolean(cached),
      missingKey: false,
      rateLimited: Boolean(error?.isRateLimited),
      error,
    };
  }
}
