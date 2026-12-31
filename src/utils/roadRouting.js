const STORAGE_KEY = 'sl-bus-road-geom-v3';
const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

const memoryCache = new Map();
const inFlight = new Map();
let storageLoaded = false;

function loadFromStorage() {
  if (storageLoaded) return;
  storageLoaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (Array.isArray(v) && v.length >= 2) {
          memoryCache.set(k, v);
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

let saveTimer = null;
function scheduleSaveToStorage() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      const obj = Object.fromEntries(memoryCache.entries());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore quota errors
    }
  }, 400);
}

export function getPairKey(idA, idB) {
  const a = Number(idA);
  const b = Number(idB);
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

export function getCachedRoadGeometry(idA, idB) {
  loadFromStorage();
  return memoryCache.get(getPairKey(idA, idB)) || null;
}

/**
 * Fetches actual road coordinates between two stops using OSRM (OpenStreetMap road network).
 * Returns an array of [lng, lat] pairs.
 */
export async function fetchRoadGeometry(
  idA,
  idB,
  posA,
  posB,
  { overview = 'simplified' } = {}
) {
  loadFromStorage();
  const key = getPairKey(idA, idB);

  const cached = memoryCache.get(key);
  if (cached && overview !== 'full') {
    return cached;
  }

  const flightKey = `${key}:${overview}`;
  if (inFlight.has(flightKey)) {
    return inFlight.get(flightKey);
  }

  const promise = (async () => {
    try {
      const url = `${OSRM_BASE}/${posA.lng},${posA.lat};${posB.lng},${posB.lat}?overview=${overview}&geometries=geojson`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
      const data = await res.json();
      const coords = data?.routes?.[0]?.geometry?.coordinates;
      if (Array.isArray(coords) && coords.length >= 2) {
        memoryCache.set(key, coords);
        scheduleSaveToStorage();
        return coords;
      }
    } catch {
      // Fall back to straight segment if offline or rate-limited
    } finally {
      inFlight.delete(flightKey);
    }

    const fallback = [
      [posA.lng, posA.lat],
      [posB.lng, posB.lat],
    ];
    return fallback;
  })();

  inFlight.set(flightKey, promise);
  return promise;
}
