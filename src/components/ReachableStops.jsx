import React, { useState, useMemo } from 'react';
import { calculateServiceFare } from '../utils/dijkstra';

export default function ReachableStops({
  reachableStops,
  originId,
  destinationId,
  mode,
  serviceType = 'normal',
  onSelectDestination,
}) {
  const [query, setQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');

  const districts = useMemo(() => {
    const set = new Set(reachableStops.map((r) => r.stop.district));
    return ['All', ...Array.from(set).sort()];
  }, [reachableStops]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reachableStops.filter(({ stop, routeNo }) => {
      if (stop.stop_id === originId) return false;
      if (districtFilter !== 'All' && stop.district !== districtFilter) return false;
      if (
        q &&
        !stop.stop_name.toLowerCase().includes(q) &&
        !stop.district.toLowerCase().includes(q) &&
        !(routeNo && String(routeNo).includes(q.replace('#', '')))
      ) {
        return false;
      }
      return true;
    });
  }, [reachableStops, originId, districtFilter, query]);

  return (
    <div className="card reachable-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Reachable Stops</h2>
          <p className="card-subtitle">
            Sorted by {mode === 'time' ? 'shortest travel time' : 'lowest bus fare'} from origin
          </p>
        </div>
        <span className="count-pill">{filtered.length} stops</span>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          className="input-search"
          placeholder="Filter by town, district, or route #..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="select-district"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
        >
          {districts.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Districts' : d}
            </option>
          ))}
        </select>
      </div>

      <div className="reachable-list">
        {filtered.length === 0 ? (
          <div className="reachable-empty">
            No towns match &ldquo;{query}&rdquo;
          </div>
        ) : (
          filtered.map(({ stop, timeMin, fareRs, distanceKm, routeNo, hops }) => {
            const isSelected = stop.stop_id === destinationId;
            const displayFare = calculateServiceFare(fareRs, serviceType);
            return (
              <button
                key={stop.stop_id}
                type="button"
                className={`reachable-row ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectDestination(stop.stop_id)}
              >
                <div className="reachable-left">
                  <span className="stop-id-badge" title={`Bus Route #${routeNo}`}>
                    #{routeNo}
                  </span>
                  <div>
                    <div className="reachable-name">{stop.stop_name}</div>
                    <div className="reachable-district">
                      {stop.district} &middot; {distanceKm.toFixed(1)} km &middot; {hops}{' '}
                      {hops === 1 ? 'hop' : 'hops'}
                    </div>
                  </div>
                </div>
                <div className="reachable-right">
                  <span className={`metric ${mode === 'time' ? 'primary' : ''}`}>
                    {timeMin} min
                  </span>
                  <span className={`metric ${mode === 'fare' ? 'primary' : ''}`}>
                    Rs. {displayFare}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
