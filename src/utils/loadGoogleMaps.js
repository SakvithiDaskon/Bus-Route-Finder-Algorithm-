let loadPromise = null;

/**
 * Dynamically loads the Google Maps JavaScript API using VITE_GOOGLE_MAPS_API_KEY.
 * Caches the in-flight/resolved promise so the script is only injected once.
 */
export function loadGoogleMaps() {
  if (typeof window !== 'undefined' && window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  if (!apiKey) {
    return Promise.reject(new Error('MISSING_API_KEY'));
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    const callbackName = '__initGoogleMapsBusPlanner';

    window[callbackName] = () => {
      delete window[callbackName];
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        loadPromise = null;
        reject(new Error('Google Maps failed to initialize.'));
      }
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly&callback=${callbackName}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      delete window[callbackName];
      loadPromise = null;
      reject(new Error('Failed to load Google Maps script.'));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}
