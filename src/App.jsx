import React, { useState, useMemo, useEffect } from 'react';
import stopsCsv from './data/stops.csv?raw';
import roadsCsv from './data/roads.csv?raw';
import {
  parseCSV,
  buildGraph,
  findShortestPath,
  getReachableStops,
  SERVICE_TYPES,
} from './utils/dijkstra';
import RouteTimeline from './components/RouteTimeline';
import NetworkMap from './components/NetworkMap';
import ReachableStops from './components/ReachableStops';

const DEFAULT_HOME_ID = 23; // Warakapola
const DEFAULT_DEST_ID = 1;  // Colombo

export default function App() {
  const { stops, roads, graph, sortedStops } = useMemo(() => {
    const parsedStops = parseCSV(stopsCsv);
    const parsedRoads = parseCSV(roadsCsv);
    const builtGraph = buildGraph(parsedStops, parsedRoads);
    const sorted = [...parsedStops].sort((a, b) =>
      a.stop_name.localeCompare(b.stop_name)
    );
    return {
      stops: parsedStops,
      roads: parsedRoads,
      graph: builtGraph,
      sortedStops: sorted,
    };
  }, []);

  const [originId, setOriginId] = useState(DEFAULT_HOME_ID);
  const [destinationId, setDestinationId] = useState(DEFAULT_DEST_ID);
  const [mode, setMode] = useState('time'); // 'time' | 'fare'
  const [serviceType, setServiceType] = useState('normal'); // 'normal' | 'semi' | 'luxury'
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('bus-planner-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('bus-planner-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const originStop = graph.stopMap.get(originId);
  const destinationStop = graph.stopMap.get(destinationId);

  const routeResult = useMemo(() => {
    if (!originId || !destinationId || originId === destinationId) return null;
    return findShortestPath(graph, originId, destinationId, mode);
  }, [graph, originId, destinationId, mode]);

  const reachableStops = useMemo(() => {
    if (!originId) return [];
    return getReachableStops(graph, originId, mode);
  }, [graph, originId, mode]);

  const handleSwap = () => {
    setOriginId(destinationId);
    setDestinationId(originId);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 6v6" />
                <path d="M15 6v6" />
                <path d="M2 12h19.6" />
                <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" />
                <circle cx="7" cy="18" r="2" />
                <path d="M9 18h5" />
                <circle cx="16" cy="18" r="2" />
              </svg>
            </div>
            <div>
              <h1>Bus Route Planner</h1>
              <p className="header-sub">
                Dijkstra + Min-Heap Shortest Path &middot; {stops.length} Stops &middot; {roads.length} Routes
              </p>
            </div>
          </div>

          <div className="header-actions">
            <div className="mode-switch" role="group" aria-label="Optimization mode">
              <button
                type="button"
                className={`mode-btn ${mode === 'time' ? 'active' : ''}`}
                onClick={() => setMode('time')}
              >
                Shortest Time
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'fare' ? 'active' : ''}`}
                onClick={() => setMode('fare')}
              >
                Lowest Fare
              </button>
            </div>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-grid">
        <section className="left-col">
          <div className="card controls-card">
            <div className="controls-header">
              <h2 className="card-title">Plan Your Journey</h2>
              {originId !== DEFAULT_HOME_ID && (
                <button
                  type="button"
                  className="home-reset-btn"
                  onClick={() => setOriginId(DEFAULT_HOME_ID)}
                >
                  Reset to Warakapola
                </button>
              )}
            </div>

            <div className="route-inputs">
              <div className="input-group">
                <label htmlFor="origin-select">Origin Stop</label>
                <select
                  id="origin-select"
                  value={originId}
                  onChange={(e) => setOriginId(Number(e.target.value))}
                >
                  {sortedStops.map((s) => (
                    <option key={s.stop_id} value={s.stop_id}>
                      {s.stop_name} ({s.district})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="swap-btn"
                onClick={handleSwap}
                title="Swap origin and destination"
                aria-label="Swap origin and destination"
              >
                &#8645;
              </button>

              <div className="input-group">
                <label htmlFor="dest-select">Destination Stop</label>
                <select
                  id="dest-select"
                  value={destinationId}
                  onChange={(e) => setDestinationId(Number(e.target.value))}
                >
                  {sortedStops.map((s) => (
                    <option key={s.stop_id} value={s.stop_id}>
                      {s.stop_name} ({s.district})
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Bus Service (NTC / SLTB Tariff)</label>
                <div className="service-switch" role="group" aria-label="Bus service type">
                  {Object.entries(SERVICE_TYPES).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      className={`service-btn ${serviceType === key ? 'active' : ''}`}
                      onClick={() => setServiceType(key)}
                    >
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <RouteTimeline
            routeResult={routeResult}
            originStop={originStop}
            destinationStop={destinationStop}
            mode={mode}
            serviceType={serviceType}
          />

          <ReachableStops
            reachableStops={reachableStops}
            originId={originId}
            destinationId={destinationId}
            mode={mode}
            serviceType={serviceType}
            onSelectDestination={setDestinationId}
          />
        </section>

        <section className="right-col">
          <NetworkMap
            stops={stops}
            roads={roads}
            originId={originId}
            destinationId={destinationId}
            routeResult={routeResult}
            mode={mode}
            theme={theme}
            onSelectOrigin={setOriginId}
            onSelectDestination={setDestinationId}
          />
        </section>
      </main>
    </div>
  );
}
