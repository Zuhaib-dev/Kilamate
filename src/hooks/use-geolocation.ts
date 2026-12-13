import { useState, useEffect } from "react";
import type { Coordinates } from "@/api/types";

const COORDINATES_KEY = "coordinates";
const LOCATION_DISABLED_KEY = "location-disabled";
const CLEAR_LOCATION_EVENT = "clear-saved-location";

export function clearSavedDeviceLocation() {
  try {
    localStorage.removeItem(COORDINATES_KEY);
    localStorage.setItem(LOCATION_DISABLED_KEY, "true");
  } catch (error) {
    console.warn("Could not clear saved device location", error);
  }
  window.dispatchEvent(new Event(CLEAR_LOCATION_EVENT));
}

function isLocationDisabled() {
  try {
    return localStorage.getItem(LOCATION_DISABLED_KEY) === "true";
  } catch {
    return false;
  }
}

interface GeolocationState {
  coordinates: Coordinates | null;
  error: string | null;
  isLoading: boolean;
}

export function useGeolocation() {
  const [locationData, setLocationData] = useState<GeolocationState>(() => {
    if (isLocationDisabled()) {
      return { coordinates: null, error: null, isLoading: false };
    }

    // Try to load cached coordinates from localStorage
    try {
      const cached = localStorage.getItem(COORDINATES_KEY);
      if (cached) {
        const coords = JSON.parse(cached);
        if (
          !Number.isFinite(coords?.lat) ||
          !Number.isFinite(coords?.lon) ||
          coords.lat < -90 || coords.lat > 90 ||
          coords.lon < -180 || coords.lon > 180
        ) {
          localStorage.removeItem(COORDINATES_KEY);
          return { coordinates: null, error: null, isLoading: true };
        }
        return {
          coordinates: coords,
          error: null,
          isLoading: false, // Don't show loading if we have cached data
        };
      }
    } catch (e) {
      console.error("Failed to parse cached coordinates", e);
    }

    return {
      coordinates: null,
      error: null,
      isLoading: true,
    };
  });

  const getLocation = () => {
    try {
      localStorage.removeItem(LOCATION_DISABLED_KEY);
    } catch {
      // Location lookup should still work when storage is unavailable.
    }
    setLocationData((prev) => ({ ...prev, isLoading: !prev.coordinates, error: null }));

    if (!navigator.geolocation) {
      setLocationData({
        coordinates: null,
        error: "Geolocation is not supported by your browser",
        isLoading: false,
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };

        try {
          localStorage.setItem(COORDINATES_KEY, JSON.stringify(coords));
        } catch (error) {
          console.warn("Could not save device location locally", error);
        }

        setLocationData({
          coordinates: coords,
          error: null,
          isLoading: false,
        });
      },

      (error) => {
        let errorMessage: string;

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage =
              "Location permission denied. Please enable location access.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable in your Locality.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out cause unavailable in your Locality .";
            break;
          default:
            errorMessage = "An unknown error occurred.";
        }

        setLocationData((prev) => ({
          coordinates: prev.coordinates,
          error: errorMessage,
          isLoading: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );
  };

  // Get location on component mount ONLY if we don't have it and it's not a fresh load blocking UX
  // Effectively, we want to AVOID requesting it immediately.
  // The best practice is to require user interaction.

  // However, often weather apps DO want to show local weather.
  // A compromise: check if we have a saved preference or if we are already permitted.
  // But standard practice: Don't call getLocation() in useEffect.

  // We will REMOVE the automatic call. The UI should show a "Locate Me" button if no location is set.
  // Get location on component mount if permission is ALREADY granted
  useEffect(() => {
    const clearSavedLocation = () => {
      setLocationData({ coordinates: null, error: null, isLoading: false });
    };

    window.addEventListener(CLEAR_LOCATION_EVENT, clearSavedLocation);

    if (isLocationDisabled()) {
      setLocationData((prev) => ({ ...prev, isLoading: false }));
      return () => window.removeEventListener(CLEAR_LOCATION_EVENT, clearSavedLocation);
    }

    // Check if permission is already granted
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        if (result.state === 'granted') {
          // If granted, fetch immediately
          getLocation();
        } else {
          // If prompt or denied, setting loading to false so we don't show a skeleton indefinitely
          // The user will see the "Enable Location" button
          setLocationData((prev) => ({ ...prev, isLoading: false }));
        }
      }).catch(() => setLocationData((prev) => ({ ...prev, isLoading: false })));
    } else {
      // Fallback for browsers not supporting permissions API
      setLocationData((prev) => ({ ...prev, isLoading: false }));
    }

    return () => window.removeEventListener(CLEAR_LOCATION_EVENT, clearSavedLocation);
  }, []);

  return {
    ...locationData,
    getLocation, // Expose method to manually refresh location
  };
}
