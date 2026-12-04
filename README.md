# Aaj — Today in Pakistan

A calm, mobile-first daily dashboard for Pakistan showing live time and date, monthly calendar, local weather with a 5-day forecast, and Pakistan/World news headlines — built for the web and packaged as an Android app with Capacitor.

## Links

- **GitHub Repository:** [https://github.com/YOUR_USERNAME/aaj](https://github.com/YOUR_USERNAME/aaj)
- **Live Demo:** [https://your-live-demo-url.example.com](https://your-live-demo-url.example.com)
- **APK Download:** [Download Debug APK](https://your-apk-download-url.example.com/app-debug.apk)

---

## Features

- **Live PKT Clock & Calendar:** Real-time `Asia/Karachi` clock with time-of-day greeting, `12h` / `24h` toggle, and a Monday-first monthly calendar highlighting today.
- **Local Weather & 5-Day Forecast:** Current temperature, feels-like, humidity, wind speed, and 5-day outlook powered by Open-Meteo, with `°C` / `°F` switching.
- **City Selection & Optional Location:** Quick-pick presets for major Pakistani cities, debounced city search across Pakistan, and optional approximate GPS location (`ACCESS_COARSE_LOCATION`).
- **Pakistan & World News:** Category tabs (`General`, `Business`, `Sports`, `Technology`, `Health`, `World`), English (`en`) and Urdu (`ur`) headline toggle, and pull-to-refresh on the News screen via GNews.
- **Offline-First Caching & Resilience:** Cache-first `localStorage` storage (`15`-minute weather TTL, `30`-minute news TTL), offline status banner, automatic refresh on reconnect/resume, retry backoff, and rate-limit cooldown protection.
- **Themes & Onboarding:** Light, Dark, and System appearance modes, first-launch onboarding flow, and built-in Privacy, Terms, Guide, and About pages.
- **Android Native Integration:** Portrait-locked Capacitor shell (`com.aaj.dashboard`), `CapacitorHttp` for native HTTP requests, `@capacitor/app` hardware back-button navigation, custom app icon, and white splash screen.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Motion, Lucide React, Inter (`@fontsource/inter`)
- **Mobile Runtime:** Capacitor 9 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/app`, `@capacitor/splash-screen`, `@capacitor/assets`)
- **APIs:** Open-Meteo (Weather Forecast & Geocoding), GNews (Top Headlines)
- **Tooling & Testing:** Node built-in test runner (`node --test`), TypeScript (`tsc --noEmit`)

---

## Project Structure

```text
.
├── android/                  # Native Android Gradle project (Capacitor)
├── assets/                   # Source icon/splash image for @capacitor/assets
├── public/                   # Static public assets (logo.svg, icon-1024.png)
├── src/
│   ├── components/           # Reusable UI components (Card, BottomNav, Tabs, Toast, etc.)
│   ├── hooks/                # Custom hooks (useClock, useWeather, useNews, useOnline, useSettings)
│   ├── pages/                # Screens (Home, News, Settings, Onboarding, Legal)
│   ├── services/             # API client, weatherService, newsService, localStorage cache
│   ├── styles/               # Design tokens (tokens.css) and global styles (global.css)
│   ├── utils/                # Date, relative time, and weather icon helpers
│   ├── App.jsx               # Root state-based navigation and Capacitor back-button wiring
│   └── main.jsx              # Application entry point
├── tests/                    # Unit tests for date and relative time utilities
├── .env.example              # Environment variable template
├── .gitignore                # Git ignore rules (excludes .env, node_modules, dist, etc.)
├── capacitor.config.json     # Capacitor appId, appName, CapacitorHttp, and SplashScreen config
├── index.html                # HTML shell with viewport-fit=cover and theme-color metadata
├── package.json              # Scripts and dependencies
├── tsconfig.json             # TypeScript check configuration
└── vite.config.js            # Vite build configuration (base: './', outDir: 'dist')
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(If npm reports a peer-dependency conflict on `esbuild`, run `npm install --legacy-peer-deps`.)*

2. **Add your `.env` file:**
   Copy `.env.example` to `.env` and add your [GNews](https://gnews.io/) API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   VITE_GNEWS_KEY=your_key_here
   ```
   > Never commit `.env` to Git (it is ignored by `.gitignore`). Without a key, the app still runs and shows cached headlines or the missing-key fallback state.

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

### Available Scripts

- `npm run dev` — Start Vite dev server on port `3000`
- `npm run build` — Build production web bundle into `dist/`
- `npm run preview` — Preview the production `dist/` build locally
- `npm test` — Run unit tests (`tests/utils.test.js`)
- `npm run lint` — Run TypeScript static checks (`tsc --noEmit`)
- `npm run clean` — Remove the `dist/` build output

---

## Building the Android Debug APK

### Prerequisites

- **JDK 17 or JDK 21** with `JAVA_HOME` configured
- **Android Studio / Android SDK** with `ANDROID_HOME` configured (plus SDK Platform, Build-Tools, and Platform-Tools matching `android/variables.gradle`)

### Build Steps

1. Make sure `.env` contains your `VITE_GNEWS_KEY` so Vite bundles it into `dist/`.
2. Build the web app and sync assets to Capacitor Android:
   ```bash
   npm run build
   npx cap sync android
   ```
3. Compile the debug APK with Gradle:
   - **Windows (PowerShell / CMD):**
     ```powershell
     cd android
     .\gradlew.bat assembleDebug
     ```
   - **macOS / Linux:**
     ```bash
     cd android
     ./gradlew assembleDebug
     ```
4. Locate the generated debug APK at:
   ```text
   android/app/build/outputs/apk/debug/app-debug.apk
   ```
