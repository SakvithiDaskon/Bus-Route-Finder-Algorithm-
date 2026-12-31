import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { STOP_POSITIONS, DISTRICT_COLORS } from '../utils/stopPositions';
import {
  fetchRoadGeometry,
  getCachedRoadGeometry,
  getPairKey,
} from '../utils/roadRouting';

// Vite worker setup
setWorkerUrl(workerUrl);

const MAP_STYLES = {
  light: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};

const SRI_LANKA_CENTER = [80.18, 6.88]; // [lng, lat]
const DEFAULT_ZOOM = 8.5;

export default function NetworkMap({
  stops,
  roads,
  originId,
  destinationId,
  routeResult,
  mode,
  theme,
  onSelectOrigin,
  onSelectDestination,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const pillMarkersRef = useRef([]);
  const initialThemeRef = useRef(theme);
  const currentStyleRef = useRef(MAP_STYLES[theme] || MAP_STYLES.light);

  const [hoveredStop, setHoveredStop] = useState(null);
  const [showLabels, setShowLabels] = useState(false);
  const [styleVersion, setStyleVersion] = useState(0);
  const [isRouting, setIsRouting] = useState(false);

  // Seed initial geometry map from localStorage cache
  const [roadGeometries, setRoadGeometries] = useState(() => {
    const initial = new Map();
    for (const road of roads) {
      const cached = getCachedRoadGeometry(road.stop_a, road.stop_b);
      if (cached) {
        initial.set(getPairKey(road.stop_a, road.stop_b), cached);
      }
    }
    return initial;
  });

  const activeEdgeSet = useMemo(() => {
    const set = new Set();
    if (routeResult?.found) {
      for (const leg of routeResult.legs) {
        set.add(leg.road.road_id);
      }
    }
    return set;
  }, [routeResult]);

  const activeStopSet = useMemo(() => {
    return new Set(routeResult?.found ? routeResult.path : []);
  }, [routeResult]);

  const stopLookup = useMemo(() => {
    const map = new Map();
    for (const s of stops) {
      map.set(s.stop_id, s);
    }
    return map;
  }, [stops]);

  // Keep latest callbacks in refs for MapLibre event handlers
  const callbacksRef = useRef({ onSelectOrigin, onSelectDestination, stopLookup });
  useEffect(() => {
    callbacksRef.current = { onSelectOrigin, onSelectDestination, stopLookup };
  }, [onSelectOrigin, onSelectDestination, stopLookup]);

  // Fetch real OSRM road directions for the active route immediately
  useEffect(() => {
    if (!routeResult?.found || !routeResult.legs?.length) return;
    let cancelled = false;

    const legsToFetch = routeResult.legs.filter((leg) => {
      const p1 = STOP_POSITIONS[leg.from];
      const p2 = STOP_POSITIONS[leg.to];
      return Boolean(p1 && p2);
    });

    if (legsToFetch.length === 0) return;

    Promise.resolve().then(() => {
      if (!cancelled) setIsRouting(true);
    });

    Promise.all(
      legsToFetch.map(async (leg) => {
        const p1 = STOP_POSITIONS[leg.from];
        const p2 = STOP_POSITIONS[leg.to];
        const coords = await fetchRoadGeometry(leg.from, leg.to, p1, p2, {
          overview: 'full',
        });
        return [getPairKey(leg.from, leg.to), coords];
      })
    ).then((entries) => {
      if (cancelled) return;
      setRoadGeometries((prev) => {
        const next = new Map(prev);
        for (const [k, coords] of entries) {
          next.set(k, coords);
        }
        return next;
      });
      setIsRouting(false);
    });

    return () => {
      cancelled = true;
    };
  }, [routeResult]);

  // Progressively hydrate background network roads in small batches
  useEffect(() => {
    let cancelled = false;

    async function hydrateBackgroundRoads() {
      const uncached = roads.filter((r) => {
        const cached = getCachedRoadGeometry(r.stop_a, r.stop_b);
        return (
          !cached &&
          STOP_POSITIONS[r.stop_a] &&
          STOP_POSITIONS[r.stop_b]
        );
      });

      const BATCH_SIZE = 4;
      for (let i = 0; i < uncached.length; i += BATCH_SIZE) {
        if (cancelled) return;
        const batch = uncached.slice(i, i + BATCH_SIZE);
        const entries = await Promise.all(
          batch.map(async (r) => {
            const p1 = STOP_POSITIONS[r.stop_a];
            const p2 = STOP_POSITIONS[r.stop_b];
            const coords = await fetchRoadGeometry(r.stop_a, r.stop_b, p1, p2, {
              overview: 'simplified',
            });
            return [getPairKey(r.stop_a, r.stop_b), coords];
          })
        );
        if (!cancelled) {
          setRoadGeometries((prev) => {
            const next = new Map(prev);
            for (const [k, coords] of entries) {
              if (!next.has(k)) next.set(k, coords);
            }
            return next;
          });
          await new Promise((res) => setTimeout(res, 150));
        }
      }
    }

    hydrateBackgroundRoads();
    return () => {
      cancelled = true;
    };
  }, [roads]);

  const buildGeoJsonData = useCallback(() => {
    const isDark = theme === 'dark';
    const hasActiveRoute = Boolean(routeResult?.found);
    const geomMap = roadGeometries;

    const inactiveRoadFeatures = [];
    for (const road of roads) {
      if (activeEdgeSet.has(road.road_id)) continue;
      const p1 = STOP_POSITIONS[road.stop_a];
      const p2 = STOP_POSITIONS[road.stop_b];
      if (!p1 || !p2) continue;

      const coords =
        geomMap.get(getPairKey(road.stop_a, road.stop_b)) || [
          [p1.lng, p1.lat],
          [p2.lng, p2.lat],
        ];

      inactiveRoadFeatures.push({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: coords,
        },
        properties: {},
      });
    }

    const activeRoadFeatures = [];
    if (hasActiveRoute) {
      for (const leg of routeResult.legs) {
        const p1 = STOP_POSITIONS[leg.from];
        const p2 = STOP_POSITIONS[leg.to];
        if (!p1 || !p2) continue;

        const coords =
          geomMap.get(getPairKey(leg.from, leg.to)) || [
            [p1.lng, p1.lat],
            [p2.lng, p2.lat],
          ];

        activeRoadFeatures.push({
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: coords,
          },
          properties: { routeNo: leg.routeNo },
        });
      }
    }

    const stopFeatures = [];
    const pulseFeatures = [];
    for (const stop of stops) {
      const pos = STOP_POSITIONS[stop.stop_id];
      if (!pos) continue;

      const isOrigin = stop.stop_id === originId;
      const isDest = stop.stop_id === destinationId;
      const isInPath = activeStopSet.has(stop.stop_id);
      const districtColor = DISTRICT_COLORS[stop.district] || '#64748b';

      const color = isOrigin
        ? '#10b981'
        : isDest
        ? '#f43f5e'
        : isInPath
        ? '#6366f1'
        : districtColor;

      const radius = isOrigin || isDest ? 9 : isInPath ? 7.5 : 5.5;
      const dimmed = hasActiveRoute && !isInPath;
      const showStopLabel = showLabels || isOrigin || isDest || isInPath;

      if (isOrigin || isDest) {
        pulseFeatures.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [pos.lng, pos.lat] },
          properties: { color: isOrigin ? '#10b981' : '#f43f5e' },
        });
      }

      stopFeatures.push({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [pos.lng, pos.lat] },
        properties: {
          stop_id: stop.stop_id,
          stop_name: stop.stop_name,
          color,
          radius,
          opacity: dimmed ? 0.45 : 0.95,
          strokeColor: isDark ? '#0f172a' : '#ffffff',
          strokeWidth: isOrigin || isDest || isInPath ? 2.5 : 1.5,
          label: showStopLabel ? stop.stop_name : '',
          isActive: isOrigin || isDest || isInPath ? 1 : 0,
        },
      });
    }

    return {
      inactiveRoads: { type: 'FeatureCollection', features: inactiveRoadFeatures },
      activeRoads: { type: 'FeatureCollection', features: activeRoadFeatures },
      stops: { type: 'FeatureCollection', features: stopFeatures },
      pulses: { type: 'FeatureCollection', features: pulseFeatures },
      hasActiveRoute,
      isDark,
    };
  }, [
    stops,
    roads,
    originId,
    destinationId,
    routeResult,
    activeEdgeSet,
    activeStopSet,
    showLabels,
    theme,
    roadGeometries,
  ]);

  // Initialize MapLibre map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialStyle = MAP_STYLES[initialThemeRef.current] || MAP_STYLES.light;
    currentStyleRef.current = initialStyle;

    const map = new MapLibreMap({
      container: mapContainerRef.current,
      style: initialStyle,
      center: SRI_LANKA_CENTER,
      zoom: DEFAULT_ZOOM,
      minZoom: 6.5,
      maxZoom: 17,
    });

    map.addControl(new NavigationControl(), 'top-right');

    map.on('style.load', () => {
      setStyleVersion((v) => v + 1);
    });

    map.on('click', 'stops-circle-layer', (e) => {
      const feature = e.features?.[0];
      if (!feature) return;
      const stopId = Number(feature.properties.stop_id);
      if (e.originalEvent?.shiftKey) {
        callbacksRef.current.onSelectOrigin(stopId);
      } else {
        callbacksRef.current.onSelectDestination(stopId);
      }
    });

    map.on('mouseenter', 'stops-circle-layer', (e) => {
      map.getCanvas().style.cursor = 'pointer';
      const feature = e.features?.[0];
      if (feature) {
        const stop = callbacksRef.current.stopLookup.get(
          Number(feature.properties.stop_id)
        );
        if (stop) setHoveredStop(stop);
      }
    });

    map.on('mouseleave', 'stops-circle-layer', () => {
      map.getCanvas().style.cursor = '';
      setHoveredStop(null);
    });

    // Fit all Sri Lankan stops on initial load
    const bounds = new LngLatBounds();
    for (const pos of Object.values(STOP_POSITIONS)) {
      bounds.extend([pos.lng, pos.lat]);
    }
    map.fitBounds(bounds, { padding: 32, animate: false });

    mapRef.current = map;

    return () => {
      for (const marker of pillMarkersRef.current) {
        marker.remove();
      }
      pillMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch OpenFreeMap style when theme changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const targetStyle = MAP_STYLES[theme] || MAP_STYLES.light;
    if (currentStyleRef.current !== targetStyle) {
      currentStyleRef.current = targetStyle;
      map.setStyle(targetStyle);
    }
  }, [theme]);

  // Sync GeoJSON sources, layers, and route pills
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    const { inactiveRoads, activeRoads, stops: stopsGeo, pulses, hasActiveRoute, isDark } =
      buildGeoJsonData();

    const upsertSource = (id, data) => {
      const existing = map.getSource(id);
      if (existing) {
        existing.setData(data);
      } else {
        map.addSource(id, { type: 'geojson', data });
      }
    };

    upsertSource('roads-inactive', inactiveRoads);
    upsertSource('roads-active', activeRoads);
    upsertSource('stops-pulse', pulses);
    upsertSource('stops-points', stopsGeo);

    if (!map.getLayer('roads-inactive-layer')) {
      map.addLayer({
        id: 'roads-inactive-layer',
        type: 'line',
        source: 'roads-inactive',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#475569' : '#94a3b8',
          'line-width': hasActiveRoute ? 1.3 : 1.8,
          'line-opacity': hasActiveRoute ? 0.3 : 0.55,
        },
      });
    } else {
      map.setPaintProperty(
        'roads-inactive-layer',
        'line-color',
        isDark ? '#475569' : '#94a3b8'
      );
      map.setPaintProperty(
        'roads-inactive-layer',
        'line-width',
        hasActiveRoute ? 1.3 : 1.8
      );
      map.setPaintProperty(
        'roads-inactive-layer',
        'line-opacity',
        hasActiveRoute ? 0.3 : 0.55
      );
    }

    if (!map.getLayer('roads-active-glow')) {
      map.addLayer({
        id: 'roads-active-glow',
        type: 'line',
        source: 'roads-active',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#818cf8' : '#6366f1',
          'line-width': 9,
          'line-opacity': isDark ? 0.35 : 0.28,
        },
      });
    } else {
      map.setPaintProperty(
        'roads-active-glow',
        'line-color',
        isDark ? '#818cf8' : '#6366f1'
      );
      map.setPaintProperty(
        'roads-active-glow',
        'line-opacity',
        isDark ? 0.35 : 0.28
      );
    }

    if (!map.getLayer('roads-active-layer')) {
      map.addLayer({
        id: 'roads-active-layer',
        type: 'line',
        source: 'roads-active',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isDark ? '#818cf8' : '#4f46e5',
          'line-width': 4,
          'line-opacity': 0.95,
        },
      });
    } else {
      map.setPaintProperty(
        'roads-active-layer',
        'line-color',
        isDark ? '#818cf8' : '#4f46e5'
      );
    }

    if (!map.getLayer('stops-pulse-layer')) {
      map.addLayer({
        id: 'stops-pulse-layer',
        type: 'circle',
        source: 'stops-pulse',
        paint: {
          'circle-radius': 15,
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.16,
          'circle-stroke-color': ['get', 'color'],
          'circle-stroke-width': 1.5,
          'circle-stroke-opacity': 0.5,
        },
      });
    }

    if (!map.getLayer('stops-circle-layer')) {
      map.addLayer({
        id: 'stops-circle-layer',
        type: 'circle',
        source: 'stops-points',
        paint: {
          'circle-radius': ['get', 'radius'],
          'circle-color': ['get', 'color'],
          'circle-opacity': ['get', 'opacity'],
          'circle-stroke-color': ['get', 'strokeColor'],
          'circle-stroke-width': ['get', 'strokeWidth'],
        },
      });
    }

    if (!map.getLayer('stops-label-layer')) {
      map.addLayer({
        id: 'stops-label-layer',
        type: 'symbol',
        source: 'stops-points',
        layout: {
          'text-field': ['get', 'label'],
          'text-size': ['case', ['==', ['get', 'isActive'], 1], 12, 10.5],
          'text-offset': [0, -1.3],
          'text-anchor': 'bottom',
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': isDark ? '#f1f5f9' : '#0f172a',
          'text-halo-color': isDark ? '#0f172a' : '#ffffff',
          'text-halo-width': 1.6,
        },
      });
    } else {
      map.setPaintProperty(
        'stops-label-layer',
        'text-color',
        isDark ? '#f1f5f9' : '#0f172a'
      );
      map.setPaintProperty(
        'stops-label-layer',
        'text-halo-color',
        isDark ? '#0f172a' : '#ffffff'
      );
    }

    // Place route number pills at the actual road midpoint
    for (const marker of pillMarkersRef.current) {
      marker.remove();
    }
    const nextPills = [];

    if (hasActiveRoute) {
      for (const leg of routeResult.legs) {
        const p1 = STOP_POSITIONS[leg.from];
        const p2 = STOP_POSITIONS[leg.to];
        if (!p1 || !p2) continue;

        const coords = roadGeometries.get(getPairKey(leg.from, leg.to));
        const midCoord =
          coords && coords.length >= 2
            ? coords[Math.floor(coords.length / 2)]
            : [(p1.lng + p2.lng) / 2, (p1.lat + p2.lat) / 2];

        const el = document.createElement('span');
        el.className = 'maplibre-route-pill';
        el.textContent = `#${leg.routeNo}`;

        const marker = new Marker({ element: el, anchor: 'center' })
          .setLngLat(midCoord)
          .addTo(map);
        nextPills.push(marker);
      }
    }
    pillMarkersRef.current = nextPills;
  }, [styleVersion, buildGeoJsonData, routeResult, roadGeometries]);

  // Fit bounds to active route whenever route changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !routeResult?.found || routeResult.path.length < 2) return;

    const bounds = new LngLatBounds();
    let count = 0;
    for (const id of routeResult.path) {
      const pos = STOP_POSITIONS[id];
      if (pos) {
        bounds.extend([pos.lng, pos.lat]);
        count++;
      }
    }

    if (count >= 2) {
      map.fitBounds(bounds, { padding: 56, maxZoom: 12 });
    }
  }, [routeResult]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = new LngLatBounds();
    for (const pos of Object.values(STOP_POSITIONS)) {
      bounds.extend([pos.lng, pos.lat]);
    }
    map.fitBounds(bounds, { padding: 32 });
  };

  return (
    <div className="card map-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Sri Lanka Transit Map</h2>
          <p className="card-subtitle">
            {stops.length} stops &middot; {roads.length} routes &middot; Real road directions
            {isRouting ? ' · Loading route…' : ''}
          </p>
        </div>
        <div className="map-header-actions">
          <button
            type="button"
            className="map-reset-btn"
            onClick={handleResetView}
            title="Fit all Sri Lankan stops"
          >
            Fit All
          </button>
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => setShowLabels(e.target.checked)}
            />
            <span>Labels</span>
          </label>
        </div>
      </div>

      <div className="map-container maplibre-map-wrapper">
        <div
          id="map"
          ref={mapContainerRef}
          className="maplibre-map-canvas"
          role="region"
          aria-label="Interactive Sri Lanka Bus Route Map"
        />

        {hoveredStop && (
          <div className="map-tooltip">
            <div className="tooltip-title">{hoveredStop.stop_name}</div>
            <div className="tooltip-sub">{hoveredStop.district} District</div>
          </div>
        )}
      </div>

      <div className="map-legend">
        <span className="legend-item">
          <span className="dot origin" /> Origin
        </span>
        <span className="legend-item">
          <span className="dot dest" /> Destination
        </span>
        <span className="legend-item">
          <span className="dot path" /> Active Path ({mode === 'time' ? 'Fastest' : 'Cheapest'})
        </span>
      </div>
    </div>
  );
}
