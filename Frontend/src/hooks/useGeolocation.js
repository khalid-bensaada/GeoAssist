import { useCallback, useState } from "react";
import { toGeoJSON } from "../utils/geo";

const TIMEOUT_MS = 10000;

const ERROR_MESSAGES = {
  1: "Location permission was denied. Allow it in your browser or choose a position on the map.",
  2: "Your position could not be determined. Choose a position on the map.",
  3: "Locating took too long. Try again or choose a position on the map.",
};

const UNSUPPORTED_MESSAGE =
  "Your browser does not support geolocation. Choose a position on the map.";

export default function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const locate = useCallback(() => {
    return new Promise((resolve) => {
      if (!("geolocation" in navigator)) {
        setError(UNSUPPORTED_MESSAGE);
        resolve(null);
        return;
      }

      setLoading(true);
      setError("");

      navigator.geolocation.getCurrentPosition(
        (result) => {
          const point = toGeoJSON(
            result.coords.latitude,
            result.coords.longitude,
          );

          setPosition(point);
          setLoading(false);
          resolve(point);
        },
        (geoError) => {
          setError(ERROR_MESSAGES[geoError.code] || ERROR_MESSAGES[2]);
          setLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: TIMEOUT_MS, maximumAge: 0 },
      );
    });
  }, []);

  const reset = useCallback(() => {
    setPosition(null);
    setError("");
  }, []);

  return { position, loading, error, locate, reset };
}
