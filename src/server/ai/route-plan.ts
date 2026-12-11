/**
 * Route rules for the tour builder, decided in code rather than left to the AI.
 *
 * Every traveller lands in Colombo and flies home from Colombo, so every tour is a loop:
 *   Colombo -> the chosen places in the most sensible order -> back to Colombo.
 * The order is the shortest loop through the chosen places, so a traveller who picks Nuwara Eliya,
 * Anuradhapura and the south never zig-zags across the island. The AI only writes the descriptions
 * for each day; it cannot change where the days are spent.
 */

export const START_SLUG = "colombo";
/** Straight-line distance is multiplied by this to estimate Sri Lankan road distance. */
export const ROAD_FACTOR = 1.3;

export type RoutePlace = {
  slug: string;
  name: string;
  lat: number | null;
  lng: number | null;
  /** Used to give the longer stays to the richer places. */
  highlightCount?: number;
};

export type PlannedDay = {
  day: number;
  slug: string;
  /** Kilometres driven to reach this day's place from the previous day's place. */
  travelKm: number;
  role: "arrival" | "touring" | "departure";
};

export type RoutePlan = {
  /** Chosen places in visiting order (Colombo itself is implied at both ends). */
  order: string[];
  /** Chosen places that could not fit into the number of days. */
  skipped: string[];
  days: PlannedDay[];
};

type Point = { lat: number; lng: number };

function haversineKm(a: Point, b: Point): number {
  const rad = (value: number) => (value * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Estimated road distance in km, rounded to the nearest 5 (never below 5 between two places). */
export function roadKm(a: Point, b: Point): number {
  return Math.max(5, Math.round((haversineKm(a, b) * ROAD_FACTOR) / 5) * 5);
}

function hasPoint(place: RoutePlace | undefined): place is RoutePlace & Point {
  return Boolean(place && place.lat !== null && place.lng !== null);
}

/** Shortest loop start -> every stop -> start, by dynamic programming (fine for up to ~12 stops). */
function shortestLoop(start: Point, stops: Array<RoutePlace & Point>): number[] {
  const n = stops.length;
  if (n <= 1) return stops.map((_, index) => index);
  const dist = (a: Point, b: Point) => haversineKm(a, b);
  const fromStart = stops.map((stop) => dist(start, stop));
  const between = stops.map((a) => stops.map((b) => dist(a, b)));

  const size = 1 << n;
  const best = Array.from({ length: size }, () => new Array<number>(n).fill(Infinity));
  const prev = Array.from({ length: size }, () => new Array<number>(n).fill(-1));
  for (let i = 0; i < n; i += 1) best[1 << i]![i] = fromStart[i]!;
  for (let mask = 1; mask < size; mask += 1) {
    for (let last = 0; last < n; last += 1) {
      const current = best[mask]![last]!;
      if (!(mask & (1 << last)) || current === Infinity) continue;
      for (let next = 0; next < n; next += 1) {
        if (mask & (1 << next)) continue;
        const nextMask = mask | (1 << next);
        const cost = current + between[last]![next]!;
        if (cost < best[nextMask]![next]!) {
          best[nextMask]![next] = cost;
          prev[nextMask]![next] = last;
        }
      }
    }
  }
  const full = size - 1;
  let end = 0;
  let endCost = Infinity;
  for (let last = 0; last < n; last += 1) {
    const cost = best[full]![last]! + fromStart[last]!;
    if (cost < endCost) {
      endCost = cost;
      end = last;
    }
  }
  const order: number[] = [];
  let mask = full;
  let cursor = end;
  while (cursor !== -1) {
    order.push(cursor);
    const before = prev[mask]![cursor]!;
    mask &= ~(1 << cursor);
    cursor = before;
  }
  order.reverse();
  // A loop can be driven either way round; go out by the nearer first stop.
  const reversed = [...order].reverse();
  return fromStart[reversed[0]!]! < fromStart[order[0]!]! ? reversed : order;
}

function loopLength(start: Point, stops: Array<RoutePlace & Point>, order: number[]): number {
  let total = 0;
  let from: Point = start;
  for (const index of order) {
    total += haversineKm(from, stops[index]!);
    from = stops[index]!;
  }
  return total + haversineKm(from, start);
}

/** The `count` places that make the shortest loop together (used when the days are too few). */
function bestSubset(
  start: Point,
  stops: Array<RoutePlace & Point>,
  count: number,
): Array<RoutePlace & Point> {
  if (count >= stops.length) return stops;
  if (count <= 0) return [];
  let bestStops: Array<RoutePlace & Point> = [];
  let bestLength = Infinity;
  const chosen: number[] = [];
  const walk = (from: number) => {
    if (chosen.length === count) {
      const subset = chosen.map((index) => stops[index]!);
      const length = loopLength(start, subset, shortestLoop(start, subset));
      if (length < bestLength) {
        bestLength = length;
        bestStops = subset;
      }
      return;
    }
    for (let index = from; index < stops.length; index += 1) {
      chosen.push(index);
      walk(index + 1);
      chosen.pop();
    }
  };
  walk(0);
  return bestStops;
}

export function planRoute(input: {
  locations: string[];
  days: number;
  places: RoutePlace[];
}): RoutePlan {
  const bySlug = new Map(input.places.map((place) => [place.slug, place]));
  const colombo = bySlug.get(START_SLUG);
  const colomboPoint: Point | null = hasPoint(colombo) ? colombo : null;

  const wanted = [...new Set(input.locations)].filter(
    (slug) => slug !== START_SLUG && bySlug.has(slug),
  );
  const located = wanted
    .map((slug) => bySlug.get(slug))
    .filter((place): place is RoutePlace & Point => hasPoint(place));
  // Places without coordinates cannot be ordered; they are visited last, in the order chosen.
  const unlocated = wanted
    .map((slug) => bySlug.get(slug))
    .filter((place): place is RoutePlace => Boolean(place) && !hasPoint(place));

  // One day per place plus the return to Colombo is the least that works.
  const capacity = Math.max(0, input.days - 1);
  const everything = [...located, ...unlocated];
  const keepLocated = Math.max(0, Math.min(located.length, capacity - 0));
  let kept: Array<RoutePlace & Point> = located;
  if (everything.length > capacity) {
    kept = colomboPoint
      ? bestSubset(colomboPoint, located, keepLocated)
      : located.slice(0, keepLocated);
  }
  const roomForUnlocated = Math.max(0, capacity - kept.length);
  const keptUnlocated = unlocated.slice(0, roomForUnlocated);

  const orderedLocated = colomboPoint
    ? shortestLoop(colomboPoint, kept).map((index) => kept[index]!)
    : kept;
  const route: RoutePlace[] = [...orderedLocated, ...keptUnlocated];
  const keptSlugs = new Set(route.map((place) => place.slug));
  const skipped = wanted.filter((slug) => !keptSlugs.has(slug));

  // Which days: arrival in Colombo (when there is room), a day or more at each place, the
  // return to Colombo on the last day.
  const days: PlannedDay[] = [];
  const stopCount = route.length;
  const colomboName = START_SLUG;
  if (stopCount === 0) {
    for (let day = 1; day <= input.days; day += 1) {
      days.push({
        day,
        slug: colomboName,
        travelKm: 0,
        role: day === 1 ? "arrival" : day === input.days ? "departure" : "touring",
      });
    }
    return { order: [], skipped, days };
  }

  const hasArrivalDay = input.days >= stopCount + 2;
  const stopDays = input.days - 1 - (hasArrivalDay ? 1 : 0);
  const share = route.map(() => 1);
  let extra = stopDays - stopCount;
  const byRichness = route
    .map((place, index) => ({ index, score: place.highlightCount ?? 0 }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  for (let round = 0; extra > 0; round += 1) {
    share[byRichness[round % byRichness.length]!.index]! += 1;
    extra -= 1;
  }

  const sequence: Array<{ slug: string; role: PlannedDay["role"] }> = [];
  if (hasArrivalDay) sequence.push({ slug: START_SLUG, role: "arrival" });
  route.forEach((place, index) => {
    for (let count = 0; count < share[index]!; count += 1) {
      sequence.push({ slug: place.slug, role: "touring" });
    }
  });
  sequence.push({ slug: START_SLUG, role: "departure" });

  let previous: RoutePlace | undefined = colombo ?? {
    slug: START_SLUG,
    name: "Colombo",
    lat: null,
    lng: null,
  };
  sequence.forEach((entry, index) => {
    const here = bySlug.get(entry.slug);
    let travelKm = 0;
    if (previous && previous.slug !== entry.slug && hasPoint(previous) && hasPoint(here)) {
      travelKm = roadKm(previous, here);
    }
    days.push({ day: index + 1, slug: entry.slug, travelKm, role: entry.role });
    previous = here ?? previous;
  });

  return { order: route.map((place) => place.slug), skipped, days };
}
