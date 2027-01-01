import React from 'react';
import { calculateServiceFare, SERVICE_TYPES } from '../utils/dijkstra';

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export default function RouteTimeline({
  routeResult,
  originStop,
  destinationStop,
  mode,
  serviceType = 'normal',
}) {
  if (!originStop || !destinationStop) {
    return (
      <div className="card empty-card">
        <p>Select an origin and destination stop to compute the optimal bus route.</p>
      </div>
    );
  }

  if (originStop.stop_id === destinationStop.stop_id) {
    return (
      <div className="card empty-card">
        <p>Origin and destination are the same stop ({originStop.stop_name}). Choose a different destination.</p>
      </div>
    );
  }

  if (!routeResult?.found) {
    return (
      <div className="card empty-card">
        <p>No bus route found between {originStop.stop_name} and {destinationStop.stop_name}.</p>
      </div>
    );
  }

  const serviceCfg = SERVICE_TYPES[serviceType] || SERVICE_TYPES.normal;
  const totalServiceFare = routeResult.legs.reduce(
    (sum, leg) => sum + calculateServiceFare(leg.fareRs, serviceType),
    0
  );
  const transfers = Math.max(0, routeResult.legs.length - 1);

  return (
    <div className="card timeline-card">
      <div className="journey-banner">
        <div className="journey-endpoints">
          <span className="journey-town">{originStop.stop_name}</span>
          <span className="journey-arrow" aria-hidden="true">&rarr;</span>
          <span className="journey-town">{destinationStop.stop_name}</span>
        </div>
        <span className="transfer-pill">
          {transfers === 0 ? 'Direct' : `${transfers} transfer${transfers > 1 ? 's' : ''}`}
        </span>
      </div>

      <div className="kpi-grid">
        <div className={`kpi-box ${mode === 'time' ? 'highlight' : ''}`}>
          <span className="kpi-label">Total Time</span>
          <span className="kpi-value">{formatDuration(routeResult.totalTime)}</span>
          <span className="kpi-sub">
            {routeResult.totalDistanceKm.toFixed(1)} km &middot; {routeResult.totalTime} min
          </span>
        </div>
        <div className={`kpi-box ${mode === 'fare' ? 'highlight' : ''}`}>
          <span className="kpi-label">{serviceCfg.label}</span>
          <span className="kpi-value">Rs. {totalServiceFare}</span>
          <span className="kpi-sub">
            {serviceType === 'normal'
              ? `${routeResult.legs.length} segment${routeResult.legs.length > 1 ? 's' : ''}`
              : `SLTB Normal: Rs. ${routeResult.totalFare}`}
          </span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">Distance</span>
          <span className="kpi-value">{routeResult.totalDistanceKm.toFixed(1)} km</span>
          <span className="kpi-sub">
            {routeResult.nodesExplored} stops &middot; {routeResult.elapsedMs.toFixed(2)} ms
          </span>
        </div>
      </div>

      <div className="timeline-header">
        <h3>Step-by-Step Journey</h3>
        <span className="badge-mode">
          {mode === 'time' ? 'Optimized for Time' : 'Optimized for Fare'}
        </span>
      </div>

      <div className="timeline">
        <div className="timeline-stop origin">
          <div className="timeline-marker origin" />
          <div className="timeline-content">
            <div className="stop-row">
              <span className="stop-name">{originStop.stop_name}</span>
              <span className="stop-tag">{originStop.district} District</span>
            </div>
            <span className="stop-role">Departure Point</span>
          </div>
        </div>

        {routeResult.legs.map((leg, idx) => (
          <React.Fragment key={`${leg.from}-${leg.to}-${idx}`}>
            <div className="timeline-leg">
              <div className="leg-line" />
              <div className="leg-card">
                <span className="bus-badge">Bus #{leg.routeNo}</span>
                <span className="leg-meta">
                  {leg.distanceKm.toFixed(1)} km &middot; {leg.timeMin} min &middot; Rs.{' '}
                  {calculateServiceFare(leg.fareRs, serviceType)}
                </span>
              </div>
            </div>

            <div
              className={`timeline-stop ${
                idx === routeResult.legs.length - 1 ? 'dest' : ''
              }`}
            >
              <div
                className={`timeline-marker ${
                  idx === routeResult.legs.length - 1 ? 'dest' : 'mid'
                }`}
              />
              <div className="timeline-content">
                <div className="stop-row">
                  <span className="stop-name">{leg.toStop.stop_name}</span>
                  <span className="stop-tag">
                    {leg.toStop.district} District
                  </span>
                </div>
                <span className="stop-role">
                  {idx === routeResult.legs.length - 1
                    ? 'Final Destination'
                    : 'Transfer / Stop'}
                </span>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
