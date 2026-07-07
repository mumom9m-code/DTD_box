/**
 * Stop-order optimizer for MVP volumes (< ~200 stops).
 * Nearest-neighbor construction + 2-opt improvement over haversine
 * distances. No paid APIs. Swap in OR-Tools later if volumes demand it.
 */

export interface Point {
  id: string;
  lat: number;
  lng: number;
}

const R = 6371; // km

export function haversineKm(a: Point, b: Point): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Returns stop ids in optimized visit order, starting from `start`. */
export function optimizeRoute(start: Point, stops: Point[]): string[] {
  if (stops.length <= 1) return stops.map((s) => s.id);

  // --- nearest neighbor construction ---
  const remaining = [...stops];
  const tour: Point[] = [];
  let current = start;
  while (remaining.length) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(current, remaining[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    current = remaining.splice(best, 1)[0];
    tour.push(current);
  }

  // --- 2-opt improvement (open tour: no return to depot) ---
  const dist = (i: number, j: number) => haversineKm(tour[i], tour[j]);
  const distFromStart = (i: number) => haversineKm(start, tour[i]);
  let improved = true;
  let guard = 0;
  while (improved && guard++ < 50) {
    improved = false;
    for (let i = -1; i < tour.length - 2; i++) {
      for (let j = i + 1; j < tour.length - 1; j++) {
        const a1 = i === -1 ? distFromStart(i + 1) : dist(i, i + 1);
        const b1 = dist(j, j + 1);
        const a2 = i === -1 ? distFromStart(j) : dist(i, j);
        const b2 = dist(i + 1, j + 1);
        if (a2 + b2 < a1 + b1 - 1e-9) {
          let lo = i + 1, hi = j;
          while (lo < hi) {
            const t = tour[lo]; tour[lo] = tour[hi]; tour[hi] = t;
            lo++; hi--;
          }
          improved = true;
        }
      }
    }
  }
  return tour.map((p) => p.id);
}
