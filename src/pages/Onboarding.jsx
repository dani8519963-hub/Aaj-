import { ArrowLeft, ArrowRight, Check, Database, LocateFixed, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../components/Card.jsx';
import { PAKISTAN_CITIES } from '../services/weatherService.js';

const QUICK_CITIES = PAKISTAN_CITIES.slice(0, 4); // Islamabad, Lahore, Karachi, Faisalabad

export function OnboardingPage({
  settings,
  locating,
  onSelectCity,
  onRequestLocation,
  onComplete,
  onShowToast,
}) {
  const [step, setStep] = useState(0);

  const handleUseLocation = async () => {
    const res = await onRequestLocation();
    if (res.ok) {
      onShowToast('Location enabled for weather.');
      setStep(2);
    } else {
      onShowToast('Location not enabled. Using Lahore for now.');
      setStep(2);
    }
  };

  return (
    <div className="onboarding-wrap page-enter">
      <Card className="onboarding-card">
        <div className="onboarding-dots" aria-label={`Step ${step + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`onboarding-dot ${i === step ? 'onboarding-dot-active' : ''}`}
            />
          ))}
        </div>

        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <img
              src="./logo.svg"
              alt="Aaj logo"
              width="64"
              height="64"
              style={{ borderRadius: 16 }}
            />
            <div>
              <h1 className="section-title" style={{ fontSize: 24, marginBottom: 8 }}>
                Welcome to Aaj
              </h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Your calm daily dashboard for Pakistan. Check Pakistan Standard Time, this
                month&apos;s calendar, local weather, and top headlines in English or Urdu—all in
                one clean place.
              </p>
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="weather-icon-wrap" aria-hidden="true">
              <MapPin size={24} />
            </div>
            <div>
              <h1 className="section-title" style={{ fontSize: 22, marginBottom: 8 }}>
                Choose your weather city
              </h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Use your approximate location once, or pick a city in Pakistan. You can change this
                anytime in Settings.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleUseLocation}
              disabled={locating}
              style={{ width: '100%' }}
            >
              <LocateFixed size={18} aria-hidden="true" />
              <span>{locating ? 'Checking location...' : 'Use my location'}</span>
            </button>

            <div className="city-chips" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
              {QUICK_CITIES.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  className="city-chip"
                  aria-pressed={!settings.useLocation && settings.city.id === city.id}
                  onClick={() => onSelectCity(city)}
                >
                  {city.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStep(2)}
              style={{ width: '100%' }}
            >
              Not now (keep {settings.city.name})
            </button>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="weather-icon-wrap" aria-hidden="true">
              <Database size={24} />
            </div>
            <div>
              <h1 className="section-title" style={{ fontSize: 22, marginBottom: 8 }}>
                Private by design
              </h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
                Weather comes from Open-Meteo and headlines come from GNews. Your preferences and
                cached items stay on your device only.
              </p>
              <ul
                style={{
                  paddingLeft: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  color: 'var(--text-secondary)',
                  fontSize: 14,
                }}
              >
                <li>No accounts, ads, or analytics</li>
                <li>No background fetching when closed</li>
                <li>Cached weather and news remain available offline</li>
              </ul>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 4 }}>
          {step > 0 ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <span />
          )}

          {step < 2 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep((s) => s + 1)}
            >
              <span>Next</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onComplete}>
              <Check size={16} aria-hidden="true" />
              <span>Get started</span>
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
