/**
 * Parse CSV text into an array of objects using the header row as keys.
 */
export function parseCSV(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = line.split(',').map((v) => v.trim());
    const row = {};
    headers.forEach((header, idx) => {
      const val = values[idx] ?? '';
      row[header] = /^\d+(\.\d+)?$/.test(val) ? Number(val) : val;
    });
    rows.push(row);
  }
  return rows;
}

export const SERVICE_TYPES = {
  normal: { label: 'SLTB Normal', multiplier: 1, minFare: 34 },
  semi: { label: 'Semi-Luxury (1.5x)', multiplier: 1.5, minFare: 51 },
  luxury: { label: 'Luxury / A/C', multiplier: 2, minFare: 66 },
};

export function calculateServiceFare(normalFareRs, serviceType = 'normal') {
  const cfg = SERVICE_TYPES[serviceType] || SERVICE_TYPES.normal;
  if (serviceType === 'normal') return normalFareRs;
  return Math.max(cfg.minFare, Math.round(normalFareRs * cfg.multiplier));
}
class MinHeap {
  constructor() {
    this.heap = [];
    this.pos = new Map();
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  insert(stopId, priority) {
    const node = { stopId, priority };
    this.heap.push(node);
    const idx = this.heap.length - 1;
    this.pos.set(stopId, idx);
    this._bubbleUp(idx);
  }

  extractMin() {
    if (this.heap.length === 0) return -1;
    const min = this.heap[0];
    const last = this.heap.pop();
    this.pos.delete(min.stopId);

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.pos.set(last.stopId, 0);
      this._sinkDown(0);
    }
    return min.stopId;
  }

  decreaseKey(stopId, newPriority) {
    const idx = this.pos.get(stopId);
    if (idx === undefined) return;
    if (newPriority < this.heap[idx].priority) {
      this.heap[idx].priority = newPriority;
      this._bubbleUp(idx);
    }
  }

  _bubbleUp(idx) {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[idx].priority >= this.heap[parent].priority) break;
      this._swap(idx, parent);
      idx = parent;
    }
  }

  _sinkDown(idx) {
    const len = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < len && this.heap[left].priority < this.heap[smallest].priority) {
        smallest = left;
      }
      if (right < len && this.heap[right].priority < this.heap[smallest].priority) {
        smallest = right;
      }
      if (smallest === idx) break;
      this._swap(idx, smallest);
      idx = smallest;
    }
  }

  _swap(i, j) {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
    this.pos.set(this.heap[i].stopId, i);
    this.pos.set(this.heap[j].stopId, j);
  }
}

/**
 * Build an undirected adjacency list graph from stops and roads.
 */
export function buildGraph(stops, roads) {
  const adjacency = new Map();
  const stopMap = new Map();

  for (const stop of stops) {
    stopMap.set(stop.stop_id, stop);
    adjacency.set(stop.stop_id, []);
  }

  for (const road of roads) {
    if (adjacency.has(road.stop_a)) {
      adjacency.get(road.stop_a).push(road);
    }
    if (adjacency.has(road.stop_b)) {
      adjacency.get(road.stop_b).push(road);
    }
  }

  return { adjacency, stopMap };
}

/**
 * Run Dijkstra's shortest path algorithm between startStop and destination.
 * @param {Object} graph - { adjacency, stopMap }
 * @param {number} startStop
 * @param {number} destination
 * @param {'time'|'fare'} mode
 */
export function findShortestPath(graph, startStop, destination, mode = 'time') {
  const t0 = performance.now();
  const { adjacency, stopMap } = graph;
  const useTime = mode === 'time';

  const distance = new Map();
  const previousStop = new Map();
  const previousRoad = new Map();
  const visited = new Set();

  const heap = new MinHeap();
  for (const stopId of stopMap.keys()) {
    distance.set(stopId, Infinity);
    heap.insert(stopId, Infinity);
  }

  distance.set(startStop, 0);
  heap.decreaseKey(startStop, 0);

  let nodesExplored = 0;

  while (!heap.isEmpty()) {
    const currentStop = heap.extractMin();
    if (currentStop === -1 || distance.get(currentStop) === Infinity) {
      break;
    }

    visited.add(currentStop);
    nodesExplored++;

    if (currentStop === destination) {
      break;
    }

    const roads = adjacency.get(currentStop) || [];
    for (const road of roads) {
      const nextStop = road.stop_a === currentStop ? road.stop_b : road.stop_a;
      if (visited.has(nextStop)) continue;

      const roadCost = useTime ? road.time_min : road.fare_rs;
      const newDistance = distance.get(currentStop) + roadCost;

      if (newDistance < distance.get(nextStop)) {
        distance.set(nextStop, newDistance);
        previousStop.set(nextStop, currentStop);
        previousRoad.set(nextStop, road);
        heap.decreaseKey(nextStop, newDistance);
      }
    }
  }

  const elapsedMs = performance.now() - t0;

    if (!distance.has(destination) || distance.get(destination) === Infinity) {
    return {
      found: false,
      path: [],
      legs: [],
      totalTime: 0,
      totalFare: 0,
      totalDistanceKm: 0,
      nodesExplored,
      elapsedMs,
    };
  }

  // Reconstruct path
  const path = [];
  const legs = [];
  let curr = destination;

  while (curr !== undefined) {
    path.unshift(curr);
    if (curr === startStop) break;
    const prev = previousStop.get(curr);
    const road = previousRoad.get(curr);
    if (prev === undefined || !road) break;
    legs.unshift({
      from: prev,
      to: curr,
      fromStop: stopMap.get(prev),
      toStop: stopMap.get(curr),
      road,
      routeNo: road.route_no,
      timeMin: road.time_min,
      fareRs: road.fare_rs,
      distanceKm: road.distance_km || 0,
    });
    curr = prev;
  }

  const totalTime = legs.reduce((acc, l) => acc + l.timeMin, 0);
  const totalFare = legs.reduce((acc, l) => acc + l.fareRs, 0);
  const totalDistanceKm = Math.round(legs.reduce((acc, l) => acc + l.distanceKm, 0) * 10) / 10;

  return {
    found: true,
    path,
    legs,
    totalTime,
    totalFare,
    totalDistanceKm,
    nodesExplored,
    elapsedMs,
  };
}

/**
 * Calculate shortest cost to all reachable stops from startStop.
 */
export function getReachableStops(graph, startStop, mode = 'time') {
  const { adjacency, stopMap } = graph;
  const useTime = mode === 'time';

  const distance = new Map();
  const altDistance = new Map();
  const kmDistance = new Map();
  const firstRoute = new Map();
  const hops = new Map();
  const visited = new Set();

  const heap = new MinHeap();
  for (const stopId of stopMap.keys()) {
    distance.set(stopId, Infinity);
    altDistance.set(stopId, Infinity);
    kmDistance.set(stopId, 0);
    hops.set(stopId, 0);
    heap.insert(stopId, Infinity);
  }

  distance.set(startStop, 0);
  altDistance.set(startStop, 0);
  heap.decreaseKey(startStop, 0);

  while (!heap.isEmpty()) {
    const currentStop = heap.extractMin();
    if (currentStop === -1 || distance.get(currentStop) === Infinity) {
      break;
    }

    visited.add(currentStop);

    const roads = adjacency.get(currentStop) || [];
    for (const road of roads) {
      const nextStop = road.stop_a === currentStop ? road.stop_b : road.stop_a;
      if (visited.has(nextStop)) continue;

      const primaryCost = useTime ? road.time_min : road.fare_rs;
      const secondaryCost = useTime ? road.fare_rs : road.time_min;
      const newDist = distance.get(currentStop) + primaryCost;

      if (newDist < distance.get(nextStop)) {
        distance.set(nextStop, newDist);
        altDistance.set(nextStop, altDistance.get(currentStop) + secondaryCost);
        kmDistance.set(nextStop, kmDistance.get(currentStop) + (road.distance_km || 0));
        firstRoute.set(
          nextStop,
          currentStop === startStop ? road.route_no : firstRoute.get(currentStop)
        );
        hops.set(nextStop, hops.get(currentStop) + 1);
        heap.decreaseKey(nextStop, newDist);
      }
    }
  }

  const results = [];
  for (const [stopId, stop] of stopMap.entries()) {
    const dist = distance.get(stopId);
    if (dist !== Infinity) {
      results.push({
        stop,
        timeMin: useTime ? dist : altDistance.get(stopId),
        fareRs: useTime ? altDistance.get(stopId) : dist,
        distanceKm: Math.round(kmDistance.get(stopId) * 10) / 10,
        routeNo: firstRoute.get(stopId) || null,
        hops: hops.get(stopId),
      });
    }
  }

  results.sort((a, b) => (useTime ? a.timeMin - b.timeMin : a.fareRs - b.fareRs));
  return results;
}
