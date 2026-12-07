// Geometry for the hero globe. Unit sphere, y up, z toward the viewer, so a
// point is on the visible side when its z is positive. No imports: the tests
// run on it directly with `node --test`.

const RAD = Math.PI / 180;

/** Latitude and longitude in degrees to a point on the unit sphere. */
export function toVec(lat, lng) {
  const phi = lat * RAD;
  const lambda = lng * RAD;
  return [
    Math.cos(phi) * Math.sin(lambda),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lambda),
  ];
}

/**
 * Spins a point about the vertical axis by `yaw` (positive turns the globe
 * west to east, as seen from space), then leans the north pole toward the
 * viewer by `tilt`. Both in radians.
 */
export function rotate([x, y, z], yaw, tilt) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  return [x1, y * ct - z1 * st, y * st + z1 * ct];
}

/**
 * The flight path between two [lat, lng] points: `steps + 1` points along the
 * great circle, raised off the surface in the middle. Longer routes fly
 * higher, so they read as distinct from short hops.
 */
export function arcPoints(from, to, steps) {
  const a = toVec(...from);
  const b = toVec(...to);
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const angle = Math.acos(dot);
  const sin = Math.sin(angle);
  const height = 0.03 + (0.3 * angle) / Math.PI;
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Spherical interpolation; falls back to straight blending for a
    // near-zero route, where sin(angle) would divide by almost nothing.
    const wa = sin < 1e-6 ? 1 - t : Math.sin((1 - t) * angle) / sin;
    const wb = sin < 1e-6 ? t : Math.sin(t * angle) / sin;
    const lift = 1 + height * Math.sin(Math.PI * t);
    points.push([
      (wa * a[0] + wb * b[0]) * lift,
      (wa * a[1] + wb * b[1]) * lift,
      (wa * a[2] + wb * b[2]) * lift,
    ]);
  }
  return points;
}

/** Same key for a route whichever way it is flown. */
export function routeKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

const MIN_ROUTE = 8 * RAD; // shorter hops barely leave the dot
const MAX_ROUTE = 110 * RAD; // longer ones wrap round the edge

/**
 * Picks a random route between two of `cities` ({ name, vec }) that both pass
 * `isFacing`, sit between 8 and 110 degrees apart, and are not in `excluded`
 * (keys from `routeKey`). With `start` (an index), every route leaves from
 * that city. Returns { from, to, angle } with indexes into `cities` and the
 * angle in radians, or null when no route turns up.
 */
export function pickRoute(cities, isFacing, excluded, random = Math.random, start) {
  const facing = [];
  for (let i = 0; i < cities.length; i++) if (isFacing(cities[i])) facing.push(i);
  if (facing.length < 2) return null;

  for (let attempt = 0; attempt < 32; attempt++) {
    const from = start ?? facing[Math.floor(random() * facing.length)];
    const to = facing[Math.floor(random() * facing.length)];
    if (from === to) continue;
    if (excluded.has(routeKey(cities[from].name, cities[to].name))) continue;
    const [ax, ay, az] = cities[from].vec;
    const [bx, by, bz] = cities[to].vec;
    const angle = Math.acos(Math.min(1, Math.max(-1, ax * bx + ay * by + az * bz)));
    if (angle < MIN_ROUTE || angle > MAX_ROUTE) continue;
    return { from, to, angle };
  }
  return null;
}

const SLOW_CONNECTIONS = new Set(["slow-2g", "2g", "3g"]);

/**
 * Whether the globe should animate, or draw one still frame instead. Network
 * and memory hints exist only in Chromium browsers; when they are missing the
 * device is treated as capable.
 */
export function shouldAnimate({
  reducedMotion,
  saveData,
  effectiveType,
  deviceMemory,
  cores,
  canvas,
}) {
  if (!canvas || reducedMotion || saveData) return false;
  if (SLOW_CONNECTIONS.has(effectiveType)) return false;
  if (deviceMemory !== undefined && deviceMemory <= 2) return false;
  if (cores !== undefined && cores <= 2) return false;
  return true;
}
