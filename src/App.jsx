import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { WifiOff } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Toast } from './components/Toast.jsx';
import { useOnline } from './hooks/useOnline.js';
import { useSettings } from './hooks/useSettings.js';
import { HomePage } from './pages/Home.jsx';
import { LegalPage } from './pages/Legal.jsx';
import { NewsPage } from './pages/News.jsx';
import { OnboardingPage } from './pages/Onboarding.jsx';
import { SettingsPage } from './pages/Settings.jsx';

export default function App() {
  const { isOnline } = useOnline();
  const {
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
  } = useSettings();

  // State-based navigation stack (Capacitor-ready, works on file:// origins)
  const [navStack, setNavStack] = useState([{ tab: 'home', legal: null }]);
  const [toastMessage, setToastMessage] = useState('');
  const navLenRef = useRef(1);
  navLenRef.current = navStack.length;

  const currentRoute = navStack[navStack.length - 1];

  const navigateTab = useCallback((tab) => {
    setNavStack((prev) => {
      const top = prev[prev.length - 1];
      if (top.tab === tab && !top.legal) return prev;
      if (tab === 'home') return [{ tab: 'home', legal: null }];
      return [{ tab: 'home', legal: null }, { tab, legal: null }];
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openLegal = useCallback((section) => {
    setNavStack((prev) => [...prev, { tab: 'settings', legal: section }]);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Single Android back button handler (ready to connect to Capacitor App.addListener('backButton'))
  const handleBackNavigation = useCallback(() => {
    if (navLenRef.current <= 1) {
      return false;
    }
    setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    return true;
  }, []);

  // Expose single back handler hook for browser support and Escape key
  useEffect(() => {
    window.__aajHandleBack = handleBackNavigation;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && navStack.length > 1) {
        handleBackNavigation();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      delete window.__aajHandleBack;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleBackNavigation, navStack.length]);

  // Connect Android hardware back button via Capacitor App plugin
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;

    let cancelled = false;
    let listenerHandle = null;

    CapApp.addListener('backButton', () => {
      if (!handleBackNavigation()) {
        CapApp.exitApp();
      }
    }).then((handle) => {
      if (cancelled) {
        handle.remove();
      } else {
        listenerHandle = handle;
      }
    });

    return () => {
      cancelled = true;
      listenerHandle?.remove();
    };
  }, [handleBackNavigation]);

  if (!onboardingDone) {
    return (
      <>
        <ErrorBoundary resetKey="onboarding" onReset={resetApp}>
          <OnboardingPage
            settings={settings}
            locating={locating}
            onSelectCity={selectCity}
            onRequestLocation={requestLocation}
            onComplete={completeOnboarding}
            onShowToast={setToastMessage}
          />
        </ErrorBoundary>
        <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
      </>
    );
  }

  const routeKey = `${currentRoute.tab}:${currentRoute.legal || 'root'}`;

  return (
    <div className="app-shell">
      {!isOnline && (
        <div className="offline-banner" role="status">
          <WifiOff size={15} aria-hidden="true" />
          <span>You are offline. Showing saved data where available.</span>
        </div>
      )}

      <BottomNav
        activeTab={currentRoute.tab}
        onNavigate={navigateTab}
        cityName={settings.city.name}
      />

      <main className="app-main">
        <ErrorBoundary resetKey={routeKey} onReset={() => navigateTab('home')}>
          {currentRoute.legal ? (
            <LegalPage section={currentRoute.legal} onBack={handleBackNavigation} />
          ) : currentRoute.tab === 'home' ? (
            <HomePage settings={settings} onSeeAllNews={() => navigateTab('news')} />
          ) : currentRoute.tab === 'news' ? (
            <NewsPage
              settings={settings}
              onChangeLang={(newsLang) => updateSettings({ newsLang })}
            />
          ) : (
            <SettingsPage
              settings={settings}
              locating={locating}
              onUpdateSettings={updateSettings}
              onSelectCity={selectCity}
              onToggleLocation={toggleLocation}
              onClearCache={clearCache}
              onResetApp={() => {
                resetApp();
                setNavStack([{ tab: 'home', legal: null }]);
              }}
              onOpenLegal={openLegal}
              onShowToast={setToastMessage}
            />
          )}
        </ErrorBoundary>
      </main>

      <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />
    </div>
  );
}
