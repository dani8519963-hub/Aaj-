import { ChevronRight, LocateFixed, Search, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Card } from '../components/Card.jsx';
import { Toggle } from '../components/Toggle.jsx';
import { PAKISTAN_CITIES, searchPakistanCities } from '../services/weatherService.js';

export function SettingsPage({
  settings,
  locating,
  onUpdateSettings,
  onSelectCity,
  onToggleLocation,
  onClearCache,
  onResetApp,
  onOpenLegal,
  onShowToast,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const abortRef = useRef(null);

  // Debounced city search (400ms)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setSearching(false);
      setSearchError('');
      return undefined;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setSearching(true);
      setSearchError('');
      try {
        const results = await searchPakistanCities(trimmed, { signal: controller.signal });
        setSearchResults(results);
        if (results.length === 0) {
          setSearchError('No matching cities found in Pakistan.');
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setSearchError('Could not search cities right now.');
        }
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [searchQuery]);

  const handleLocationToggle = async (nextVal) => {
    const res = await onToggleLocation(nextVal);
    if (!nextVal) {
      onShowToast(`Switched back to ${settings.manualCity?.name || 'Lahore'}.`);
      return;
    }
    if (res.ok) {
      onShowToast('Using your current location for weather.');
    } else if (res.reason === 'previously_denied' || res.reason === 'denied') {
      onShowToast('Location permission denied. Keeping your selected city.');
    } else {
      onShowToast('Geolocation is not available on this device.');
    }
  };

  const handlePickCity = (city) => {
    onSelectCity(city);
    setSearchQuery('');
    setSearchResults([]);
    onShowToast(`City set to ${city.name}.`);
  };

  const handleClearCache = () => {
    onClearCache();
    onShowToast('Cached weather and news cleared.');
  };

  return (
    <div className="page-enter">
      <div className="section-header">
        <h1 className="section-title" style={{ fontSize: 22 }}>
          Settings
        </h1>
      </div>

      <div className="settings-grid">
        <div className="dashboard-col">
          {/* Display & Units */}
          <Card className="stagger-card" style={{ '--stagger-index': 0 }}>
            <h2 className="section-title" style={{ fontSize: 17, marginBottom: 12 }}>
              Display
            </h2>

            <div className="settings-group">
              <div className="settings-row">
                <div className="settings-row-label">
                  <span className="settings-row-title">Theme</span>
                  <span className="settings-row-desc">Choose light, dark, or match device</span>
                </div>
                <div className="segmented" role="group" aria-label="Theme">
                  {[
                    { id: 'light', label: 'Light' },
                    { id: 'dark', label: 'Dark' },
                    { id: 'system', label: 'System' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="segmented-btn"
                      aria-pressed={settings.theme === opt.id}
                      onClick={() => onUpdateSettings({ theme: opt.id })}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-label">
                  <span className="settings-row-title">Temperature</span>
                  <span className="settings-row-desc">Applies to weather &amp; wind</span>
                </div>
                <div className="segmented" role="group" aria-label="Temperature unit">
                  {['C', 'F'].map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      className="segmented-btn"
                      aria-pressed={settings.unit === unit}
                      onClick={() => onUpdateSettings({ unit })}
                    >
                      °{unit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-row">
                <div className="settings-row-label">
                  <span className="settings-row-title">Clock format</span>
                  <span className="settings-row-desc">12-hour or 24-hour time</span>
                </div>
                <div className="segmented" role="group" aria-label="Clock format">
                  <button
                    type="button"
                    className="segmented-btn"
                    aria-pressed={!settings.clock24h}
                    onClick={() => onUpdateSettings({ clock24h: false })}
                  >
                    12h
                  </button>
                  <button
                    type="button"
                    className="segmented-btn"
                    aria-pressed={settings.clock24h}
                    onClick={() => onUpdateSettings({ clock24h: true })}
                  >
                    24h
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Location & City */}
          <Card className="stagger-card" style={{ '--stagger-index': 1 }}>
            <h2 className="section-title" style={{ fontSize: 17, marginBottom: 12 }}>
              Weather location
            </h2>

            <div className="settings-group">
              <div className="settings-row">
                <div className="settings-row-label">
                  <label htmlFor="use-location-toggle" className="settings-row-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <LocateFixed size={16} aria-hidden="true" style={{ color: 'var(--accent)' }} />
                    <span>Use my location</span>
                  </label>
                  <span className="settings-row-desc">
                    {locating
                      ? 'Checking location...'
                      : settings.locationDenied
                        ? 'Permission denied. Choose a city below.'
                        : settings.useLocation
                          ? 'Using device GPS coordinates'
                          : `Selected: ${settings.city.name}`}
                  </span>
                </div>
                <Toggle
                  id="use-location-toggle"
                  checked={settings.useLocation}
                  disabled={locating}
                  label="Use my location for weather"
                  onChange={handleLocationToggle}
                />
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
                <label
                  htmlFor="city-search-input"
                  style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}
                >
                  Search city in Pakistan
                </label>

                <div className="input-wrap">
                  <Search size={16} className="input-icon" aria-hidden="true" />
                  <input
                    id="city-search-input"
                    type="search"
                    className="text-input"
                    placeholder="Type a city name (e.g. Sialkot)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoComplete="off"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear city search"
                      style={{
                        position: 'absolute',
                        right: 6,
                        minWidth: 36,
                        minHeight: 36,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {searching && (
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
                    Searching cities...
                  </p>
                )}

                {!searching && searchError && (
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8 }}>
                    {searchError}
                  </p>
                )}

                {searchResults.length > 0 && (
                  <div className="search-results" role="list" aria-label="City search results">
                    {searchResults.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        className="search-result-item"
                        onClick={() => handlePickCity(city)}
                      >
                        <span style={{ fontWeight: 500 }}>{city.name}</span>
                        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{city.region}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Popular cities
                </p>
                <div className="city-chips">
                  {PAKISTAN_CITIES.map((city) => {
                    const selected = !settings.useLocation && settings.city.id === city.id;
                    return (
                      <button
                        key={city.id}
                        type="button"
                        className="city-chip"
                        aria-pressed={selected}
                        onClick={() => handlePickCity(city)}
                      >
                        {city.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="dashboard-col">
          {/* Storage & Cache */}
          <Card className="stagger-card" style={{ '--stagger-index': 2 }}>
            <h2 className="section-title" style={{ fontSize: 17, marginBottom: 12 }}>
              Storage
            </h2>

            <div className="settings-group">
              <div className="settings-row">
                <div className="settings-row-label">
                  <span className="settings-row-title">Clear cached data</span>
                  <span className="settings-row-desc">Removes saved weather and news articles</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClearCache}
                  style={{ minHeight: 44, padding: '0 14px', fontSize: 13 }}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Clear cache</span>
                </button>
              </div>

              <div className="settings-row">
                <div className="settings-row-label">
                  <span className="settings-row-title">Reset app</span>
                  <span className="settings-row-desc">Restores defaults and shows setup again</span>
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setConfirmReset(true)}
                    style={{ minHeight: 44, padding: '0 14px', fontSize: 13 }}
                  >
                    Reset
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setConfirmReset(false)}
                      style={{ minHeight: 44, padding: '0 12px', fontSize: 13 }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => {
                        setConfirmReset(false);
                        onResetApp();
                      }}
                      style={{ minHeight: 44, padding: '0 12px', fontSize: 13 }}
                    >
                      Confirm
                    </button>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Help & Legal */}
          <Card className="stagger-card" style={{ '--stagger-index': 3 }}>
            <h2 className="section-title" style={{ fontSize: 17, marginBottom: 8 }}>
              Help &amp; legal
            </h2>

            <div>
              {[
                { id: 'guide', label: 'User Guide' },
                { id: 'privacy', label: 'Privacy Policy' },
                { id: 'terms', label: 'Terms of Use' },
                { id: 'about', label: 'About Aaj' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="settings-link-row"
                  onClick={() => onOpenLegal(item.id)}
                >
                  <span>{item.label}</span>
                  <ChevronRight size={18} aria-hidden="true" style={{ color: 'var(--text-secondary)' }} />
                </button>
              ))}
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-subtle)',
                marginTop: 8,
                paddingTop: 12,
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                color: 'var(--text-secondary)',
              }}
            >
              <span>App version</span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>1.0.0</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
