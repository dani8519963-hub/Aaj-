import {
  AlertCircle,
  ArrowRight,
  Droplets,
  MapPin,
  Newspaper,
  RefreshCw,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useState } from 'react';
import { Card } from '../components/Card.jsx';
import { ErrorState } from '../components/ErrorState.jsx';
import { HeadlineRowSkeleton, WeatherSkeleton } from '../components/Skeleton.jsx';
import { useClock } from '../hooks/useClock.js';
import { useNews } from '../hooks/useNews.js';
import { useWeather } from '../hooks/useWeather.js';
import { formatShortDay, getCalendarGrid } from '../utils/formatDate.js';
import { formatUpdatedAgo, timeAgo } from '../utils/timeAgo.js';
import { weatherCodeToIcon } from '../utils/weatherCodeToIcon.js';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function formatTemp(tempC, unit) {
  if (tempC === null || tempC === undefined || Number.isNaN(tempC)) return '--';
  const val = unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
  return `${Math.round(val)}°`;
}

function formatWind(windKmh, unit) {
  if (windKmh === null || windKmh === undefined || Number.isNaN(windKmh)) return '--';
  if (unit === 'F') {
    return `${Math.round(windKmh * 0.621371)} mph`;
  }
  return `${Math.round(windKmh)} km/h`;
}

function HeadlineThumb({ src }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="headline-thumb-sm" aria-hidden="true">
        <Newspaper size={20} />
      </div>
    );
  }

  return (
    <div className="headline-thumb-sm">
      <img
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function HomePage({ settings, onSeeAllNews }) {
  const { parts, clock, fullDate, monthYear, greeting, dateKey } = useClock(settings.clock24h);
  const weatherState = useWeather(settings.city);
  const newsState = useNews({
    category: 'general',
    lang: settings.newsLang,
    enabled: true,
  });

  const calendarCells = getCalendarGrid(parts.year, parts.month);
  const topHeadlines = newsState.articles.slice(0, 3);
  const isUrdu = settings.newsLang === 'ur';

  const currentWeather = weatherState.weather?.current;
  const forecast = weatherState.weather?.forecast || [];
  const currentCondition = currentWeather
    ? weatherCodeToIcon(currentWeather.weatherCode, currentWeather.isDay)
    : null;
  const CurrentIcon = currentCondition?.Icon;

  return (
    <div className="page-enter">
      <div className="dashboard-grid">
        {/* Left column: Clock + Mini Calendar */}
        <div className="dashboard-col">
          <Card className="stagger-card" style={{ '--stagger-index': 0 }}>
            <p className="hero-greeting">{greeting}</p>
            <div className="hero-clock" aria-label={`Current time in Pakistan: ${clock.main} ${clock.period}`}>
              <span className="hero-clock-main">{clock.main}</span>
              <span className="hero-clock-meta">
                <span className="hero-clock-seconds">{clock.seconds}</span>
                {clock.period && <span className="hero-clock-period">{clock.period}</span>}
              </span>
            </div>
            <p className="hero-date">{fullDate}</p>
            <p className="hero-subdate">Pakistan Standard Time</p>
          </Card>

          <Card className="stagger-card" style={{ '--stagger-index': 1 }} aria-label={`Calendar for ${monthYear}`}>
            <div className="section-header" style={{ marginBottom: 12 }}>
              <h2 className="section-title" style={{ fontSize: 17 }}>
                {monthYear}
              </h2>
              <span className="section-subtitle" data-date-key={dateKey}>
                Today: {parts.day}
              </span>
            </div>

            <div className="calendar-weekdays" aria-hidden="true">
              {WEEKDAYS.map((day, idx) => (
                <span key={idx} className="calendar-weekday">
                  {day}
                </span>
              ))}
            </div>

            <div className="calendar-grid" role="grid" aria-label={monthYear}>
              {calendarCells.map((cell) => {
                const isToday = cell.isCurrentMonth && cell.day === parts.day;
                const classNames = [
                  'calendar-cell',
                  !cell.isCurrentMonth ? 'calendar-cell-muted' : '',
                  isToday ? 'calendar-cell-today' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <span
                    key={cell.key}
                    className={classNames}
                    aria-current={isToday ? 'date' : undefined}
                  >
                    {cell.day}
                  </span>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right column: Weather + Top 3 Headlines */}
        <div className="dashboard-col">
          <Card className="stagger-card" style={{ '--stagger-index': 2 }} aria-label="Weather">
            {weatherState.isLoading && !weatherState.weather ? (
              <WeatherSkeleton />
            ) : weatherState.weather && currentWeather ? (
              <>
                <div className="weather-top">
                  <div style={{ minWidth: 0 }}>
                    <div className="weather-city-row">
                      <MapPin size={16} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--accent)' }} />
                      <span className="weather-city-name">{settings.city.name}</span>
                    </div>
                    <p className="weather-updated">
                      {weatherState.updatedAt ? formatUpdatedAgo(weatherState.updatedAt) : 'Live forecast'}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn-icon"
                    onClick={weatherState.refresh}
                    disabled={weatherState.isRefreshing}
                    aria-label="Refresh weather"
                    title="Refresh weather"
                  >
                    <RefreshCw
                      size={18}
                      className={weatherState.isRefreshing ? 'spin' : ''}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="weather-current">
                  <div className="weather-temp-group">
                    <div className="weather-icon-wrap" aria-hidden="true">
                      {CurrentIcon && <CurrentIcon size={28} />}
                    </div>
                    <div>
                      <div className="weather-temp">{formatTemp(currentWeather.tempC, settings.unit)}</div>
                      <div className="weather-condition">{currentCondition?.label}</div>
                    </div>
                  </div>
                </div>

                <div className="weather-metrics">
                  <span className="weather-metric-item">
                    <Thermometer size={14} aria-hidden="true" />
                    <span>Feels like {formatTemp(currentWeather.feelsLikeC, settings.unit)}</span>
                  </span>
                  <span className="weather-metric-item">
                    <Droplets size={14} aria-hidden="true" />
                    <span>Humidity {currentWeather.humidity ?? '--'}%</span>
                  </span>
                  <span className="weather-metric-item">
                    <Wind size={14} aria-hidden="true" />
                    <span>Wind {formatWind(currentWeather.windKmh, settings.unit)}</span>
                  </span>
                </div>

                {forecast.length > 0 && (
                  <div className="weather-forecast" aria-label="5-day forecast">
                    {forecast.map((day, idx) => {
                      const dayInfo = weatherCodeToIcon(day.weatherCode, true);
                      const DayIcon = dayInfo.Icon;
                      return (
                        <div key={day.date} className="weather-forecast-day">
                          <span className="weather-forecast-label">
                            {idx === 0 ? 'Today' : formatShortDay(day.date)}
                          </span>
                          <DayIcon size={18} aria-label={dayInfo.label} style={{ color: 'var(--accent)' }} />
                          <span className="weather-forecast-temps">
                            {formatTemp(day.maxC, settings.unit)}{' '}
                            <span className="weather-forecast-low">{formatTemp(day.minC, settings.unit)}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {weatherState.error && (
                  <div className="inline-notice" role="status">
                    <span className="inline-notice-text">
                      <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                      <span>
                        {weatherState.rateLimited
                          ? 'Weather updates paused for 1 hour.'
                          : "Couldn't update."}
                      </span>
                    </span>
                    {!weatherState.rateLimited && (
                      <button type="button" className="inline-notice-action" onClick={weatherState.refresh}>
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <ErrorState
                title="Weather unavailable"
                message={weatherState.error?.message || "Couldn't load weather for this location."}
                onRetry={weatherState.refresh}
                actionLabel="Retry"
              />
            )}
          </Card>

          <Card className="stagger-card" style={{ '--stagger-index': 3 }} aria-label="Top headlines">
            <div className="section-header">
              <div>
                <h2 className="section-title">Top headlines</h2>
                {newsState.updatedAt && (
                  <p className="section-subtitle">{formatUpdatedAgo(newsState.updatedAt)}</p>
                )}
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={onSeeAllNews}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                <span>See all</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            {newsState.isLoading && topHeadlines.length === 0 ? (
              <HeadlineRowSkeleton />
            ) : (
              <>
                {topHeadlines.length > 0 ? (
                  <div className="headline-list">
                    {topHeadlines.map((article) => (
                      <a
                        key={article.id}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="headline-item"
                      >
                        <HeadlineThumb src={article.image} />
                        <div className="headline-body">
                          <span className={`headline-title-sm ${isUrdu ? 'news-rtl' : ''}`}>
                            {article.title}
                          </span>
                          <span className="news-meta">
                            <span className="news-source">{article.source}</span>
                            <span aria-hidden="true">·</span>
                            <span className="news-time">{timeAgo(article.publishedAt)}</span>
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <ErrorState
                    icon={Newspaper}
                    title={
                      newsState.missingKey
                        ? 'News key needed'
                        : newsState.rateLimited
                          ? 'News limit reached'
                          : 'No cached headlines yet'
                    }
                    message={
                      newsState.missingKey
                        ? 'Add VITE_GNEWS_KEY to your .env file to load live Pakistan headlines.'
                        : newsState.rateLimited
                          ? 'GNews limit reached. Requests are paused for 1 hour.'
                          : newsState.error?.message || 'Headlines could not be loaded right now.'
                    }
                    onRetry={!newsState.missingKey && !newsState.rateLimited ? newsState.refresh : undefined}
                    actionLabel="Retry"
                  />
                )}

                {topHeadlines.length > 0 && (newsState.error || newsState.missingKey) && (
                  <div className="inline-notice" role="status">
                    <span className="inline-notice-text">
                      <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                      <span>
                        {newsState.missingKey
                          ? 'Showing cached headlines (API key missing).'
                          : newsState.rateLimited
                            ? 'Showing cached headlines (paused for 1 hour).'
                            : "Couldn't update."}
                      </span>
                    </span>
                    {!newsState.missingKey && !newsState.rateLimited && (
                      <button type="button" className="inline-notice-action" onClick={newsState.refresh}>
                        Retry
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
