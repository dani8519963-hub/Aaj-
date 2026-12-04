import { Home, MapPin, Newspaper, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'news', label: 'News', Icon: Newspaper },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export function BottomNav({ activeTab, onNavigate, cityName }) {
  return (
    <nav className="app-nav" aria-label="Primary navigation">
      <div className="app-nav-inner">
        <button
          type="button"
          className="app-nav-brand"
          onClick={() => onNavigate('home')}
          aria-label="Aaj Home"
        >
          <img src="./logo.svg" alt="" width="28" height="28" />
          <span>Aaj</span>
        </button>

        <div className="app-nav-links">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isCurrent = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                className="app-nav-btn"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onNavigate(id)}
              >
                <Icon size={20} strokeWidth={isCurrent ? 2.25 : 1.75} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="app-nav-context" aria-label="Selected city">
          <MapPin size={14} aria-hidden="true" />
          <span>{cityName || 'Lahore'}</span>
        </div>
      </div>
    </nav>
  );
}
