# 🌤️ Kilamate - Advanced Weather & Air Quality App

<div align="center">
  <a href="https://kilamate.netlify.app" target="_blank">
    <img src="https://www.zuhaibrashid.com/Kilamate.png" alt="Kilamate Banner" style="width:100%; max-width:800px; border-radius:12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
  </a>
  <br/><br/>

  **A next-generation Weather & Air Quality Forecasting application crafted with React, Vite, TypeScript, and Shadcn UI.**

  <p align="center">
    <a href="https://kilamate.netlify.app" target="_blank">
      <img src="https://img.shields.io/badge/Live_Demo-Visit_Now-000000?style=for-the-badge&logo=netlify&logoColor=white" alt="Live Demo" />
    </a>
    <a href="https://github.com/Zuhaib-dev/Kilamate">
      <img src="https://img.shields.io/github/stars/Zuhaib-dev/Kilamate?style=for-the-badge&color=blue" alt="GitHub Stars" />
    </a>
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <a href="https://www.zuhaibrashid.com/">
      <img src="https://img.shields.io/badge/Developer-Zuhaib_Rashid-indigo?style=for-the-badge&logo=react" alt="Developer Portfolio" />
    </a>
  </p>
</div>

---

## 📌 About Kilamate

**Kilamate** is a modern, high-performance weather forecasting platform developed by **Zuhaib Rashid**. It goes far beyond standard temperature readings to deliver **Real-time Air Quality Index (AQI)** data, historical weather comparisons, Recharts-powered analytics, and highly specialized **Kashmir agricultural insights** for orchard owners and farmers.

Designed with an obsession for user experience, Kilamate features a beautiful glassmorphic interface, dynamic weather-reactive backgrounds (clear sky, rain, snow, thunderstorm, mist, and more), buttery-smooth Lenis scroll, and lightning-fast performance powered by **Vite** and **TanStack Query**.

---

## 📸 App in Action

<div align="center">
  <img src="https://raw.githubusercontent.com/Zuhaib-dev/Kilamate/main/public/og.webp" alt="Kilamate Dashboard" width="800" style="border-radius:12px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); margin-bottom: 20px;">
</div>

---

## 🏗️ Architecture & Data Flow

Kilamate uses a robust, modern frontend architecture to deliver real-time data seamlessly.

```mermaid
graph TD;
    User((User)) -->|Interacts| UI[React UI / Shadcn];
    UI -->|Triggers| RQ[TanStack Query];

    subgraph Frontend [Kilamate Client]
        UI
        RQ
        State[Zustand Store]
        SW[Service Worker / PWA]
    end

    RQ -->|Fetch| API[API Services Layer];
    API -->|Weather & AQI| OWM(OpenWeather API);
    API -->|Historical Data| OM(Open-Meteo Archive);
    API -->|News proxy| NF[Netlify Function];
    NF -->|GNews API| GN(GNews API);

    OWM -->|JSON Response| API;
    OM -->|JSON Response| API;
    GN -->|JSON Response| NF;

    API -->|Formats Data| RQ;
    RQ -->|Updates Cache| UI;
    UI -->|Reads Preferences| State;
    SW -->|Offline Cache| RQ;
```

---

## 🚀 Key Features

### 🌪️ Core Weather & Analytics
- **Live Weather Dashboard** — Highly accurate real-time data for any location globally.
- **Air Quality Index (AQI)** — Deep-dive into US AQI scores, localized health warnings, and pollutant breakdowns (PM2.5, CO, NO₂).
- **Hourly & 7-Day Forecast** — Interactive Recharts visualizing temperature, humidity, and precipitation trends.
- **Interactive 3D Globe & Maps** — Explore weather patterns with `react-globe.gl` and Leaflet tile maps.
- **History vs. Now** — Compares current weather against 5-year historical averages to identify climate anomalies.
- **AI-Powered "Best Day" Suggester** — Scores the weekly forecast to recommend the optimal day for outdoor activities.
- **Moon Phase Tracker** — Live lunar phase display with illumination percentage.
- **Allergy Forecast** — Pollen and allergen risk levels based on weather conditions.

### 🌐 Global Reach & Accessibility
- **Progressive Web App (PWA)** — Installable on any device; fully offline-capable via Workbox service worker.
- **Multi-language Support** — English, हिंदी (Hindi), and اردو (Urdu) via `i18next`, with keyboard shortcut cycling.
- **Voice Search** — Hands-free city lookup using the Web Speech API.
- **Keyboard Shortcuts** — Power-user shortcuts (`Ctrl+K` search, `T` theme, `L` language, `F5` refresh, `?` help, etc.).
- **Push Notifications** — Browser notification support for weather alerts.
- **Share Button** — Native Web Share API / clipboard fallback for sharing weather snapshots.
- **Offline Indicator** — Automatically surfaces a banner when the network is unavailable.

### 🍎 Specialized Agriculture Advisor (Kashmir)
- **SKUAST-K Spray Schedule** — Built-in apple phenology tracker with duration-based spray calendars.
- **Smart Disease Tracking** — Calculates *Mills Period* conditions to warn orchard owners about **Apple Scab** risk from live temperature & humidity.
- **Micro-Localized Intelligence** — Critical farming insights translated into Urdu and Hindi natively.

### 🏠 Smart Lifestyle Advisors
- **Smart Home Advisor** — Weather-driven suggestions (open windows, run AC, etc.).
- **Travel Advisory** — Live road and travel condition alerts based on current weather.
- **Regional Overview** — Aggregated weather snapshot for surrounding cities/regions.
- **Weather News Feed** — Locally relevant weather news via a Netlify Function proxy (keeps API keys server-side).

### ✨ Premium UX/UI
- **Weather-Reactive Backgrounds** — Animated backgrounds react to conditions: clear day/night, clouds, rain, drizzle, thunderstorm, snow, and mist.
- **Animated Mesh Background** — Subtle generative mesh layer for depth and polish.
- **Lenis Smooth Scroll** — Physics-based smooth scrolling on desktop (native scroll preserved on mobile).
- **Page Transition Animations** — Framer Motion `AnimatePresence` route transitions.
- **Golden Hour & Sun Tracker** — Visualizes the sun's arc, exact sunrise/sunset, and twilight times.
- **Smart Wind Compass** — Animated SVG compass tracking wind speed against the Beaufort scale.
- **Glassmorphism Design** — Stunning, modern interface built with Tailwind CSS and Shadcn UI.
- **Error Monitoring** — Sentry integration catches and reports runtime errors in production.
- **Usage Analytics** — Microsoft Clarity integration for heatmaps, session insights, and UX optimization (loaded via [index.html](index.html)).

---

## 🧪 Tech Stack

| Category | Technology |
|---|---|
| **Core Framework** | React 18, Vite 5, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v3, Shadcn UI (Radix UI), Framer Motion |
| **Scroll** | Lenis (`@studio-freight/react-lenis`) |
| **State & Fetching** | TanStack Query v5, Zustand v5 |
| **Routing** | React Router DOM v6 |
| **Maps & 3D** | Leaflet, React-Leaflet, React-Globe.gl, Three.js |
| **Visualizations** | Recharts, Lucide React, React Icons |
| **PWA & i18n** | Vite PWA, Workbox, i18next, react-i18next |
| **Backend / Proxy** | Netlify Functions (`@netlify/functions`) |
| **Monitoring & Analytics** | Sentry (`@sentry/react`), Microsoft Clarity |
| **SEO** | react-helmet-async |
| **Testing** | Vitest, React Testing Library |
| **DevOps** | Docker, docker-compose, Netlify CI/CD |
| **Data Providers** | OpenWeather API, GNews API, Open-Meteo |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` | Open city search |
| `T` | Toggle light / dark theme |
| `L` | Cycle language (EN → हिंदी → اردو) |
| `N` | Enable push notifications |
| `S` | Open settings / preferences |
| `F5` | Force-refresh weather data |
| `Shift + ?` | Show all shortcuts |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**
- **OpenWeather API key** ([Get one free here](https://openweathermap.org/api))
- **GNews API key** ([Get one free here](https://gnews.io/))

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Zuhaib-dev/Kilamate.git
   cd Kilamate
   ```

2. **Windows Users (Fix Execution Policy):**
   If you encounter a "running scripts is disabled" error, run PowerShell as Administrator:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Environment Variables:**
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   Add your API keys to the `.env` file:
   ```env
   VITE_OPENWEATHER_API_KEY=your_openweather_key
   VITE_GNEWS_API_KEY=your_gnews_key # optional for local development only
   ```

   In Netlify, set `GNEWS_API_KEY` as a server-side environment variable for the news function. Do not set the production key as a `VITE_` variable.

5. **Start Development Server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server (exposed on all network interfaces) |
| `npm run build` | Type-check + production build |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit tests |

### 🐳 Docker

```bash
# Build and run with docker-compose
docker-compose up --build
```

---

## 👨‍💻 Meet the Developer

<div align="center">
  <a href="https://www.zuhaibrashid.com/">
    <img src="https://avatars.githubusercontent.com/u/148768789?v=4" width="120" style="border-radius: 50%; border: 4px solid #4f46e5; margin-bottom: 15px;" alt="Zuhaib Rashid" />
  </a>

  ### Zuhaib Rashid
  **Frontend Web Developer | Class 12 (Medical Stream)**  
  📍 Srinagar, Jammu and Kashmir, India

  *Passionate about building fast, accessible, and beautifully designed web applications. Kilamate is a testament to blending great design with complex data visualization.*
</div>

### 🔗 Connect With Me & View My Portfolio

If you liked Kilamate, check out my other work!

- 🌐 **Portfolio / Website:** [**www.zuhaibrashid.com**](https://www.zuhaibrashid.com/)
- 💼 **LinkedIn:** [Xuhaib Rashid](https://www.linkedin.com/in/xuhaib-rashid-661345318)
- 🐙 **GitHub:** [@Zuhaib-dev](https://github.com/Zuhaib-dev/)
- 🐦 **Twitter / X:** [@xuhaib_x9](https://x.com/xuhaib_x9)
- 📧 **Email:** [zuhaibrashid01@gmail.com](mailto:zuhaibrashid01@gmail.com)

---

## 🤝 Contributing

Contributions are always welcome!

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License & Acknowledgements

- This project is licensed under the [MIT License](LICENSE).
- Special thanks to **Sheryians Coding School**.

<div align="center">
  <br/>
  Made with ❤️ by <a href="https://www.zuhaibrashid.com/">Zuhaib Rashid</a>
</div>
 