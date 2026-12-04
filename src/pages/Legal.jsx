import { ArrowLeft } from 'lucide-react';
import { Card } from '../components/Card.jsx';

function PrivacyContent() {
  return (
    <div className="legal-prose">
      <p>
        <strong>Last updated:</strong> December 2, 2026
      </p>
      <p>
        Aaj is designed to give you today&apos;s date, time, weather, and headlines without collecting
        personal data.
      </p>

      <h2>What we do not collect</h2>
      <ul>
        <li>No user accounts, sign-ins, or profiles.</li>
        <li>No advertising networks, trackers, or behavioral analytics.</li>
        <li>No server operated by Aaj stores your activity or preferences.</li>
      </ul>

      <h2>On-device storage</h2>
      <p>
        Your theme, temperature units, clock format, selected city, and cached weather or news
        articles are stored solely on your device using browser/app local storage.
      </p>

      <h2>Location data</h2>
      <p>
        If you choose to enable &ldquo;Use my location&rdquo;, your approximate coordinates are sent
        directly to Open-Meteo (open-meteo.com) solely to retrieve the local weather forecast. Aaj
        does not store or transmit your coordinates anywhere else. If you decline permission, your
        chosen city is used instead.
      </p>

      <h2>News requests</h2>
      <p>
        When fetching news headlines, requests are sent directly from your device to GNews
        (gnews.io) for the active category and language.
      </p>

      <h2>Permissions used</h2>
      <ul>
        <li>
          <strong>Internet access:</strong> Required to download weather forecasts, city search
          results, and news headlines.
        </li>
        <li>
          <strong>Approximate location (optional):</strong> Requested only once if you tap &ldquo;Use
          my location&rdquo;.
        </li>
      </ul>

      <h2>How to clear your data</h2>
      <p>
        You can delete cached weather and news at any time via <strong>Settings &rarr; Clear cache</strong>,
        or wipe all settings and cached data via <strong>Settings &rarr; Reset app</strong>. You can
        also clear app storage in your device or browser settings.
      </p>

      <h2>Children&apos;s privacy</h2>
      <p>
        Aaj does not knowingly collect personal information from children or anyone else.
      </p>

      <h2>Contact</h2>
      <p>Questions about this policy can be sent to [YOUR EMAIL].</p>
    </div>
  );
}

function TermsContent() {
  return (
    <div className="legal-prose">
      <p>
        <strong>Last updated:</strong> December 2, 2026
      </p>
      <p>
        By using Aaj, you agree to these simple terms.
      </p>

      <h2>Informational use only</h2>
      <p>
        Weather forecasts, times, and news summaries shown in Aaj are provided for general
        informational purposes only. Do not rely solely on this app for severe weather emergencies
        or critical safety decisions.
      </p>

      <h2>Third-party data &amp; accuracy</h2>
      <p>
        Weather data comes from Open-Meteo and news headlines come from GNews. Third-party feeds
        may occasionally be delayed, incomplete, rate-limited, or unavailable.
      </p>

      <h2>No warranty</h2>
      <p>
        Aaj is provided &ldquo;as is&rdquo; without warranties of any kind, whether express or
        implied, including accuracy, reliability, or continuous availability.
      </p>

      <h2>Publisher rights</h2>
      <p>
        All news headlines, summaries, images, and articles belong to their respective publishers
        and copyright holders. Tapping an article opens the original publisher&apos;s page.
      </p>
    </div>
  );
}

function GuideContent() {
  return (
    <div className="legal-prose">
      <h2>Screens overview</h2>
      <ul>
        <li>
          <strong>Home:</strong> Shows a time-of-day greeting, live Pakistan clock, full date,
          current month calendar, 5-day weather forecast for your city, and the top 3 headlines.
        </li>
        <li>
          <strong>News:</strong> Browse Pakistan headlines across General, Business, Sports,
          Technology, and Health, plus global headlines in the World tab. Tap any card to read the
          full article in a new tab.
        </li>
        <li>
          <strong>Settings:</strong> Customize theme (Light, Dark, System), temperature units
          (°C/°F), 12/24-hour clock, city, location permission, and storage.
        </li>
      </ul>

      <h2>Changing your city</h2>
      <p>
        Open <strong>Settings &rarr; Weather location</strong>. Tap any popular Pakistani city or
        use the search box to find another city in Pakistan. You can also turn on &ldquo;Use my
        location&rdquo; to fetch weather for your current coordinates.
      </p>

      <h2>Switching news language</h2>
      <p>
        In the <strong>News</strong> tab, use the <strong>EN / اردو</strong> toggle in the top right.
        Urdu headlines automatically format right-to-left.
      </p>

      <h2>Refreshing data</h2>
      <p>
        Weather caches for 15 minutes and news caches for 30 minutes. To refresh immediately, tap
        the refresh icon on Home or News, or pull down at the top of the News feed on touch devices.
      </p>

      <h2>Installing the Android APK</h2>
      <p>
        When packaged with Capacitor as an APK, transfer the APK to your Android phone, open it,
        and allow installation from your browser or file manager when prompted.
      </p>

      <h2>Frequently asked questions</h2>
      <ul>
        <li>
          <strong>Why doesn&apos;t news update while the app is closed?</strong> Aaj performs no
          background fetching to protect your battery and mobile data. Stale data refreshes only
          while the app is open and visible.
        </li>
        <li>
          <strong>Why was location denied?</strong> If you tapped &ldquo;Don&apos;t allow&rdquo; or
          your browser blocked location access, Aaj keeps your selected city and will not prompt you
          again. You can re-enable location permission anytime in your browser or Android app
          settings.
        </li>
        <li>
          <strong>What does offline mode show?</strong> An offline banner appears at the top while
          your previously cached weather and headlines remain readable. Once you reconnect, stale
          items update automatically.
        </li>
      </ul>
    </div>
  );
}

function AboutContent() {
  return (
    <div className="legal-prose">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
        <img
          src="./logo.svg"
          alt="Aaj logo"
          width="56"
          height="56"
          style={{ borderRadius: 14, flexShrink: 0 }}
        />
        <div>
          <h2 style={{ margin: 0, fontSize: 20 }}>Aaj</h2>
          <p style={{ margin: 0, fontSize: 14 }}>Version 1.0.0</p>
        </div>
      </div>

      <p>
        Aaj (Urdu for &ldquo;today&rdquo;) is a calm daily dashboard built for Pakistan, bringing
        together time, date, weather, and headlines in a fast, distraction-free experience.
      </p>

      <h2>Credits</h2>
      <ul>
        <li>
          <strong>Weather &amp; Geocoding:</strong> Open-Meteo (open-meteo.com)
        </li>
        <li>
          <strong>News Headlines:</strong> GNews (gnews.io)
        </li>
        <li>
          <strong>Icons:</strong> Lucide (lucide.dev)
        </li>
        <li>
          <strong>Typography:</strong> Inter by Rasmus Andersson
        </li>
      </ul>

      <h2>Contact</h2>
      <p>Feedback or questions: [YOUR EMAIL]</p>
    </div>
  );
}

const SECTION_META = {
  privacy: { title: 'Privacy Policy', Component: PrivacyContent },
  terms: { title: 'Terms of Use', Component: TermsContent },
  guide: { title: 'User Guide', Component: GuideContent },
  about: { title: 'About Aaj', Component: AboutContent },
};

export function LegalPage({ section = 'about', onBack }) {
  const { title, Component } = SECTION_META[section] || SECTION_META.about;

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <button
          type="button"
          className="btn-icon"
          onClick={onBack}
          aria-label="Back to Settings"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <h1 className="section-title" style={{ fontSize: 22 }}>
          {title}
        </h1>
      </div>

      <Card>
        <Component />
      </Card>
    </div>
  );
}
