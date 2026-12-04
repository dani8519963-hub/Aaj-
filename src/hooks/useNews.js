import { useCallback, useEffect, useRef, useState } from 'react';
import { getCachedNews, getNews, NEWS_TTL_MS } from '../services/newsService.js';
import { useOnline } from './useOnline.js';

export function useNews({ category = 'general', lang = 'en', enabled = true } = {}) {
  const { isOnline, isVisible } = useOnline();

  const [state, setState] = useState(() => {
    const cached = getCachedNews({ category, lang });
    return {
      articles: cached?.data || [],
      updatedAt: cached?.timestamp || null,
      isLoading: enabled && !cached,
      isRefreshing: false,
      missingKey: false,
      rateLimited: false,
      error: null,
    };
  });

  const prevKeyRef = useRef(`${category}:${lang}`);
  const wasOfflineRef = useRef(!isOnline);

  const loadNews = useCallback(
    async (force = false) => {
      if (!enabled) return;
      const cached = getCachedNews({ category, lang });

      if (!force && cached && !cached.isStale) {
        setState({
          articles: cached.data,
          updatedAt: cached.timestamp,
          isLoading: false,
          isRefreshing: false,
          missingKey: false,
          rateLimited: false,
          error: null,
        });
        return;
      }

      if (!isOnline) {
        setState({
          articles: cached?.data || [],
          updatedAt: cached?.timestamp || null,
          isLoading: false,
          isRefreshing: false,
          missingKey: false,
          rateLimited: false,
          error: cached ? null : new Error('You are offline.'),
        });
        return;
      }

      setState((prev) => ({
        ...prev,
        articles: cached?.data || prev.articles,
        updatedAt: cached?.timestamp || prev.updatedAt,
        isLoading: !cached && prev.articles.length === 0,
        isRefreshing: Boolean(cached || prev.articles.length > 0),
        error: null,
      }));

      const result = await getNews({ category, lang, force });
      setState({
        articles: result.articles,
        updatedAt: result.timestamp,
        isLoading: false,
        isRefreshing: false,
        missingKey: result.missingKey,
        rateLimited: result.rateLimited,
        error: result.error,
      });
    },
    [category, enabled, isOnline, lang],
  );

  useEffect(() => {
    if (!enabled) return;
    const key = `${category}:${lang}`;
    const keyChanged = prevKeyRef.current !== key;
    prevKeyRef.current = key;

    const cached = getCachedNews({ category, lang });
    if (keyChanged) {
      setState({
        articles: cached?.data || [],
        updatedAt: cached?.timestamp || null,
        isLoading: !cached,
        isRefreshing: false,
        missingKey: false,
        rateLimited: false,
        error: null,
      });
    }

    if (isVisible && (!cached || cached.isStale)) {
      loadNews(false);
    }
  }, [category, enabled, isVisible, lang, loadNews]);

  useEffect(() => {
    if (!enabled) return;
    if (wasOfflineRef.current && isOnline && isVisible) {
      const cached = getCachedNews({ category, lang });
      if (!cached || cached.isStale) {
        loadNews(false);
      }
    }
    wasOfflineRef.current = !isOnline;
  }, [category, enabled, isOnline, isVisible, lang, loadNews]);

  useEffect(() => {
    if (!enabled || !isVisible || !isOnline) return undefined;
    const timer = setInterval(() => {
      const cached = getCachedNews({ category, lang });
      if (!cached || Date.now() - cached.timestamp >= NEWS_TTL_MS) {
        loadNews(false);
      }
    }, 60 * 1000);

    return () => clearInterval(timer);
  }, [category, enabled, isOnline, isVisible, lang, loadNews]);

  const refresh = useCallback(() => loadNews(true), [loadNews]);

  return {
    ...state,
    refresh,
  };
}
