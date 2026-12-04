import { AlertCircle, Newspaper, RefreshCw } from 'lucide-react';
import { useRef, useState } from 'react';
import { ErrorState } from '../components/ErrorState.jsx';
import { NewsCardSkeleton } from '../components/Skeleton.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { useNews } from '../hooks/useNews.js';
import { NEWS_CATEGORIES } from '../services/newsService.js';
import { formatUpdatedAgo, timeAgo } from '../utils/timeAgo.js';

function NewsThumb({ src }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="news-thumb-wrap" aria-hidden="true">
        <Newspaper size={32} />
      </div>
    );
  }

  return (
    <div className="news-thumb-wrap">
      <img
        src={src}
        alt=""
        className="news-thumb"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function NewsPage({ settings, onChangeLang }) {
  const [activeCategory, setActiveCategory] = useState('general');
  const [pullDistance, setPullDistance] = useState(0);
  const touchStartYRef = useRef(null);

  const newsState = useNews({
    category: activeCategory,
    lang: settings.newsLang,
    enabled: true,
  });

  const isUrdu = settings.newsLang === 'ur';
  const tabItems = NEWS_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.label,
  }));

  const handleTouchStart = (e) => {
    if (window.scrollY <= 0 && e.touches.length === 1) {
      touchStartYRef.current = e.touches[0].clientY;
    } else {
      touchStartYRef.current = null;
    }
  };

  const handleTouchMove = (e) => {
    if (touchStartYRef.current === null) return;
    const delta = e.touches[0].clientY - touchStartYRef.current;
    if (delta > 0 && window.scrollY <= 0) {
      setPullDistance(Math.min(72, Math.round(delta * 0.45)));
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance >= 52 && !newsState.isRefreshing) {
      newsState.refresh();
    }
    touchStartYRef.current = null;
    setPullDistance(0);
  };

  return (
    <div
      className="page-enter"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull-to-refresh visual indicator */}
      {pullDistance > 8 && (
        <div
          className="ptr-indicator"
          style={{
            height: pullDistance,
            opacity: Math.min(1, pullDistance / 48),
          }}
          aria-hidden="true"
        >
          <RefreshCw size={15} className={pullDistance >= 52 ? 'spin' : ''} />
          <span>{pullDistance >= 52 ? 'Release to refresh' : 'Pull to refresh'}</span>
        </div>
      )}

      <div className="news-toolbar">
        <div className="news-toolbar-top">
          <div style={{ minWidth: 0 }}>
            <h1 className="section-title" style={{ fontSize: 22 }}>
              News
            </h1>
            <p className="section-subtitle">
              {newsState.updatedAt
                ? formatUpdatedAgo(newsState.updatedAt)
                : activeCategory === 'world'
                  ? 'World headlines'
                  : 'Pakistan headlines'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <div className="segmented" role="group" aria-label="News language">
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={settings.newsLang === 'en'}
                onClick={() => onChangeLang('en')}
              >
                EN
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={settings.newsLang === 'ur'}
                onClick={() => onChangeLang('ur')}
                lang="ur"
              >
                اردو
              </button>
            </div>

            <button
              type="button"
              className="btn-icon"
              onClick={newsState.refresh}
              disabled={newsState.isRefreshing}
              aria-label="Refresh headlines"
              title="Refresh headlines"
            >
              <RefreshCw
                size={18}
                className={newsState.isRefreshing ? 'spin' : ''}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <Tabs
          items={tabItems}
          activeId={activeCategory}
          onChange={setActiveCategory}
          ariaLabel="News categories"
        />
      </div>

      {/* Notice when showing cached articles alongside an API error or missing key */}
      {newsState.articles.length > 0 && (newsState.error || newsState.missingKey) && (
        <div className="inline-notice" role="status" style={{ marginTop: 0, marginBottom: 16 }}>
          <span className="inline-notice-text">
            <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>
              {newsState.missingKey
                ? 'Showing cached headlines. Add VITE_GNEWS_KEY in .env to fetch live news.'
                : newsState.rateLimited
                  ? 'API limit reached. News updates paused for 1 hour.'
                  : "Couldn't update. Showing saved headlines."}
            </span>
          </span>
          {!newsState.missingKey && !newsState.rateLimited && (
            <button type="button" className="inline-notice-action" onClick={newsState.refresh}>
              Retry
            </button>
          )}
        </div>
      )}

      {newsState.isLoading && newsState.articles.length === 0 ? (
        <div className="news-grid">
          {[0, 1, 2, 3].map((i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      ) : newsState.articles.length > 0 ? (
        <div className="news-grid">
          {newsState.articles.map((article, idx) => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-card stagger-card"
              style={{ '--stagger-index': Math.min(idx, 9) }}
            >
              <NewsThumb src={article.image} />

              <div className="news-meta">
                <span className="news-source">{article.source}</span>
                <span aria-hidden="true">·</span>
                <span className="news-time">{timeAgo(article.publishedAt)}</span>
              </div>

              <h2 className={`news-title ${isUrdu ? 'news-rtl' : ''}`} lang={isUrdu ? 'ur' : 'en'}>
                {article.title}
              </h2>

              {article.description && (
                <p className={`news-summary ${isUrdu ? 'news-rtl' : ''}`} lang={isUrdu ? 'ur' : 'en'}>
                  {article.description}
                </p>
              )}
            </a>
          ))}
        </div>
      ) : (
        <div className="card">
          <ErrorState
            icon={Newspaper}
            title={
              newsState.missingKey
                ? 'GNews API key required'
                : newsState.rateLimited
                  ? 'News requests paused'
                  : 'No headlines available'
            }
            message={
              newsState.missingKey
                ? 'Add your GNews API key to .env as VITE_GNEWS_KEY to read live headlines for Pakistan and the world.'
                : newsState.rateLimited
                  ? 'You reached the hourly GNews request limit. Requests are paused for 1 hour.'
                  : newsState.error?.message || 'No articles were returned for this category right now.'
            }
            onRetry={!newsState.missingKey && !newsState.rateLimited ? newsState.refresh : undefined}
            actionLabel="Retry"
          />
        </div>
      )}
    </div>
  );
}
