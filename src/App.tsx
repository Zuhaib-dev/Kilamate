import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "./components/ui/sonner";
import { Layout } from "./components/layout";
import { ThemeProvider, useTheme } from "./context/theme-provider";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "./components/error-boundary";
import { useKeyboardShortcuts } from "./hooks/use-keyboard-shortcuts";
import { KeyboardShortcutsDialog } from "./components/keyboard-shortcuts-dialog";
import { useState, useEffect, Suspense, lazy } from "react";
import WeatherSkeleton from "./components/loading-skeleton";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { pageVariants } from "./lib/animations";
import { toast } from "sonner";
import { useNotifications } from "./hooks/use-notifications";
import { usePreferences } from "./hooks/use-preferences";
import { useTranslation } from "react-i18next";
import { ReactLenis } from "@studio-freight/react-lenis";
import { WeatherThemeProvider } from "./context/weather-theme-provider";
import { HelmetProvider } from "react-helmet-async";

// Lazy load routes for better performance
const WeatherDashboard = lazy(() =>
  import("@/pages/weather-dashboard").then((module) => ({
    default: module.WeatherDashboard,
  })),
);
const CityPage = lazy(() =>
  import("@/pages/city-page").then((module) => ({ default: module.CityPage })),
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20 * 60 * 1000, // 20 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes (increased from 5)
      retry: 2,
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
      refetchOnReconnect: true, // Refetch when network reconnects
      refetchInterval: false, // Don't auto-refetch
      refetchIntervalInBackground: false,
      // Enable offline mode - use cached data when offline
      networkMode: "offlineFirst", // Try cache first, then network
    },
  },
});

import { MeshBackground } from "./components/motion/MeshBackground";

function AppContent() {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const { setTheme, theme } = useTheme();
  const { requestPermission, permission } = useNotifications();
  const { language, setLanguage } = usePreferences();
  const { i18n } = useTranslation();

  // Sync i18n with preferences store
  useEffect(() => {
    if (language && i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [language, i18n]);

  // Listen for custom event to open shortcuts dialog
  useEffect(() => {
    const handleOpenShortcuts = () => setShowShortcuts(true);
    window.addEventListener("open-shortcuts-dialog", handleOpenShortcuts);
    return () =>
      window.removeEventListener("open-shortcuts-dialog", handleOpenShortcuts);
  }, []);

  useKeyboardShortcuts([
    {
      key: "k",
      description: "Open search",
      callback: () => {
        // Dispatch a custom event that CitySearch listens to
        window.dispatchEvent(new CustomEvent("open-city-search"));
      },
    },
    {
      key: "t",
      description: "Toggle theme",
      callback: () => {
        const newTheme = theme === "dark" ? "light" : "dark";
        setTheme(newTheme);
        toast.success(`Switched to ${newTheme} mode`);
      },
    },
    {
      key: "n",
      description: "Toggle notifications",
      callback: () => {
        if (permission === "granted") {
          toast.info("Notifications are already enabled");
        } else {
          requestPermission();
        }
      },
    },
    {
      // F5 refreshes data without conflicting with the browser's Ctrl+R reload
      key: "F5",
      description: "Refresh weather data",
      callback: () => {
        queryClient.invalidateQueries();
        toast.success("Weather data refreshed!");
      },
    },
    {
      key: "l",
      description: "Toggle language",
      callback: () => {
        const langs: ("en" | "hi" | "ur")[] = ["en", "hi", "ur"];
        const currentIndex = langs.indexOf(language as "en" | "hi" | "ur");
        const nextLang = langs[(currentIndex + 1) % langs.length];
        setLanguage(nextLang);
        i18n.changeLanguage(nextLang);
        const langNames = { en: "English", hi: "हिंदी", ur: "اردو" };
        toast.success(`Language changed to ${langNames[nextLang]}`);
      },
    },
    {
      key: "s",
      description: "Toggle settings",
      callback: () => {
        window.dispatchEvent(new CustomEvent("open-settings"));
      },
    },
    {
      key: "?",
      shift: true,
      description: "Show keyboard shortcuts",
      callback: () => {
        setShowShortcuts(true);
      },
    },
  ]);

  const location = useLocation();

  return (
    <>
      <MeshBackground />
      <Layout>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <Suspense fallback={<WeatherSkeleton />}>
                    <WeatherDashboard />
                  </Suspense>
                }
              />
              <Route
                path="/city/:cityName"
                element={
                  <Suspense fallback={<WeatherSkeleton />}>
                    <CityPage />
                  </Suspense>
                }
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </Layout>
      <Toaster richColors />
      <KeyboardShortcutsDialog
        open={showShortcuts}
        onOpenChange={setShowShortcuts}
      />
    </>
  );
}

// Detect mobile/touch devices — Lenis adds JS lerp on top of native inertia scroll
// which causes double-painting and jank on mobile. Let native scroll handle it.
const isMobileDevice =
  typeof window !== "undefined" &&
  /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);

function App() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(preference.matches);
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const content = (
    <MotionConfig reducedMotion="user">
      <HelmetProvider>
        <ErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              <ThemeProvider defaultTheme="light">
                <WeatherThemeProvider>
                  <AppContent />
                </WeatherThemeProvider>
              </ThemeProvider>
            </BrowserRouter>
            {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
          </QueryClientProvider>
        </ErrorBoundary>
      </HelmetProvider>
    </MotionConfig>
  );

  // On mobile: skip Lenis entirely — native momentum scroll is always 60fps
  if (isMobileDevice || prefersReducedMotion) {
    return content;
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.08,
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1.0,
        infinite: false,
        // syncTouch disabled — never use Lenis on touch
        syncTouch: false,
      }}
    >
      {content}
    </ReactLenis>
  );
}

export default App;

