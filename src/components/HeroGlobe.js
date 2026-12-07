"use client";

import { useEffect, useRef } from "react";
import { LAND_DOTS } from "@/components/globe/landDots";
import {
  arcPoints,
  pickRoute,
  rotate,
  routeKey,
  shouldAnimate,
  toVec,
} from "@/components/globe/geo";

/**
 * [lat, lng] of the cities arcs fly between. The animation joins random pairs
 * of these, so the more there are, and the more evenly spread, the less it
 * repeats.
 */
const CITIES = {
  sanFrancisco: [37.77, -122.42],
  losAngeles: [34.05, -118.24],
  seattle: [47.61, -122.33],
  vancouver: [49.28, -123.12],
  denver: [39.74, -104.99],
  chicago: [41.88, -87.63],
  toronto: [43.65, -79.38],
  newYork: [40.71, -74.01],
  miami: [25.76, -80.19],
  mexicoCity: [19.43, -99.13],
  bogota: [4.71, -74.07],
  lima: [-12.05, -77.04],
  saoPaulo: [-23.55, -46.63],
  buenosAires: [-34.6, -58.38],
  santiago: [-33.45, -70.67],
  london: [51.51, -0.13],
  paris: [48.86, 2.35],
  madrid: [40.42, -3.7],
  berlin: [52.52, 13.4],
  stockholm: [59.33, 18.07],
  warsaw: [52.23, 21.01],
  rome: [41.9, 12.5],
  istanbul: [41.01, 28.98],
  moscow: [55.76, 37.62],
  casablanca: [33.57, -7.59],
  lagos: [6.52, 3.38],
  cairo: [30.04, 31.24],
  nairobi: [-1.29, 36.82],
  johannesburg: [-26.2, 28.05],
  capeTown: [-33.92, 18.42],
  dubai: [25.2, 55.27],
  delhi: [28.61, 77.21],
  mumbai: [19.08, 72.88],
  bangalore: [12.97, 77.59],
  bangkok: [13.76, 100.5],
  singapore: [1.35, 103.82],
  jakarta: [-6.21, 106.85],
  manila: [14.6, 120.98],
  hongKong: [22.32, 114.17],
  shanghai: [31.23, 121.47],
  beijing: [39.9, 116.41],
  seoul: [37.57, 126.98],
  tokyo: [35.68, 139.65],
  sydney: [-33.87, 151.21],
  melbourne: [-37.81, 144.96],
  auckland: [-36.85, 174.76],
};

const CITY_LIST = Object.entries(CITIES).map(([name, latLng]) => ({
  name,
  vec: toVec(...latLng),
}));

/**
 * Routes for the still frame, which has to look the same every time. Taken in
 * order, skipping any that share a city with one already drawn.
 */
const STILL_ROUTES = [
  ["london", "berlin"],
  ["saoPaulo", "lagos"],
  ["nairobi", "dubai"],
  ["newYork", "london"],
  ["capeTown", "nairobi"],
  ["dubai", "delhi"],
  ["delhi", "singapore"],
  ["singapore", "sydney"],
  ["seoul", "tokyo"],
  ["tokyo", "sanFrancisco"],
  ["sanFrancisco", "newYork"],
  ["mexicoCity", "saoPaulo"],
];

const ARC_STEPS = 48;

/** The flight path for a route, built once per city pair and kept. */
const pathCache = new Map();
function pathFor(a, b) {
  const key = `${a}>${b}`;
  if (!pathCache.has(key)) {
    pathCache.set(key, {
      cities: [a, b],
      from: toVec(...CITIES[a]),
      to: toVec(...CITIES[b]),
      points: arcPoints(CITIES[a], CITIES[b], ARC_STEPS),
    });
  }
  return pathCache.get(key);
}

/** Dot positions on the unit sphere, flat [x, y, z, ...]. */
const DOTS = new Float32Array((LAND_DOTS.length / 2) * 3);
for (let i = 0; i < LAND_DOTS.length / 2; i++) {
  DOTS.set(toVec(LAND_DOTS[i * 2] / 10, LAND_DOTS[i * 2 + 1] / 10), i * 3);
}

const TURN_MS = 48000; // one full turn
const TILT = 0.3; // radians the north pole leans toward the viewer
const START_LNG = 20; // longitude facing the viewer on first paint
const ARC_GAP_MS = [400, 1300]; // random wait before the next arc
const ARC_MS = [1300, 2800]; // head travel time, short hop to longest route
const TAIL = 0.55; // bright segment length, as a share of the route
const RING_MS = 1200;
const MAX_ARCS = 6;
const RECENT = 10; // a pair cannot fly again until this many others have

/** A point is hidden when it is behind the sphere, not merely past its edge. */
const visible = ([x, y, z]) => z >= 0 || x * x + y * y > 1;

/**
 * The theme colors, resolved to rgb() so canvas can always parse them, plus
 * the glow's strength and reach. The rim color is a light gray on white but a
 * near-black on the dark sheet, so the same glow reads far heavier in light
 * mode; there it is fainter and tighter.
 */
function readColors(probe) {
  const read = (variable) => {
    probe.style.color = `var(${variable})`;
    return getComputedStyle(probe).color;
  };
  const dark = document.documentElement.classList.contains("dark");
  return {
    dot: read("--muted-foreground"),
    ink: read("--foreground"),
    line: read("--sheet-line"),
    glowAlpha: dark ? 0.35 : 0.12,
    glowReach: dark ? 1.06 : 1.035,
  };
}

function readEnvironment() {
  const connection = navigator.connection;
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: connection?.saveData,
    effectiveType: connection?.effectiveType,
    deviceMemory: navigator.deviceMemory,
    cores: navigator.hardwareConcurrency,
    canvas: Boolean(document.createElement("canvas").getContext?.("2d")),
  };
}

/**
 * The hero picture: a dotted globe turning slowly, with files arcing between
 * cities. Drawn on a 2D canvas; on reduced motion, Data Saver, slow
 * connections and low-end devices it draws one still frame instead. The loop
 * stops while the globe is off screen or the tab is hidden.
 */
export default function HeroGlobe() {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const probeRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let colors = readColors(probeRef.current);
    let animate = shouldAnimate(readEnvironment());
    let inView = true;
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0; // timestamp of the previous frame, 0 when paused
    let clock = 0; // ms of animation played, frozen while paused
    let nextArc = 0;
    let arcs = []; // { path, start, duration, landed }
    let rings = []; // { at, start }
    let recent = []; // routeKeys of the last RECENT arcs, newest last

    const yawAt = (ms) => -START_LNG * (Math.PI / 180) + (ms / TURN_MS) * 2 * Math.PI;

    function project([x, y], radius, cx, cy) {
      return [cx + x * radius, cy - y * radius];
    }

    // Cities too near the rim would fly arcs that hook out past the edge.
    const facing = (vec, yaw) => rotate(vec, yaw, TILT)[2] > 0.25;
    const between = ([low, high], share) => low + (high - low) * share;

    /**
     * Launches an arc between two random cities facing the viewer, skipping
     * pairs in flight or flown in the last RECENT arcs. Longer routes fly
     * longer, so arcs do not all move in step.
     */
    function spawnArc(yaw) {
      const excluded = new Set(recent);
      for (const arc of arcs) excluded.add(routeKey(...arc.path.cities));
      const route = pickRoute(CITY_LIST, (city) => facing(city.vec, yaw), excluded);
      if (!route) return;
      const path = pathFor(CITY_LIST[route.from].name, CITY_LIST[route.to].name);
      arcs.push({
        path,
        start: clock,
        duration: between(ARC_MS, Math.min(1, route.angle / (Math.PI / 2))),
        landed: false,
      });
      recent = [...recent, routeKey(...path.cities)].slice(-RECENT);
    }

    /** The still frame's arcs: fixed routes, none sharing a city. */
    function stillArcs(yaw) {
      const used = new Set();
      const picked = [];
      for (const [a, b] of STILL_ROUTES) {
        if (picked.length === 4) break;
        if (used.has(a) || used.has(b)) continue;
        const path = pathFor(a, b);
        if (!facing(path.from, yaw) || !facing(path.to, yaw)) continue;
        used.add(a);
        used.add(b);
        picked.push({ path, start: 0, duration: ARC_MS[1], landed: true });
      }
      return picked;
    }

    /** One stroke per segment of `points` from index `a` to `b`. */
    function strokeSegments(points, a, b, yaw, radius, cx, cy, alpha) {
      for (let i = a; i < b; i++) {
        const p = rotate(points[i], yaw, TILT);
        const q = rotate(points[i + 1], yaw, TILT);
        if (!visible(p) || !visible(q)) continue;
        ctx.globalAlpha = alpha(i);
        const [x1, y1] = project(p, radius, cx, cy);
        const [x2, y2] = project(q, radius, cx, cy);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    /**
     * A faint trace of the whole route, with a bright segment running from
     * `from` to `to` (shares of the route, clamped) on top of it.
     */
    function drawArc(points, from, to, yaw, radius, cx, cy) {
      const a = Math.floor(Math.max(0, from) * ARC_STEPS);
      const b = Math.ceil(Math.min(1, to) * ARC_STEPS);
      ctx.strokeStyle = colors.ink;
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(1, radius * 0.005);
      strokeSegments(points, 0, ARC_STEPS, yaw, radius, cx, cy, () => 0.14);
      ctx.lineWidth = Math.max(1.5, radius * 0.01);
      // Brighter toward the head, so the arc reads as moving.
      strokeSegments(points, a, b, yaw, radius, cx, cy, (i) =>
        0.1 + 0.9 * ((i - a) / Math.max(1, b - a)),
      );
    }

    function drawCity(vec, yaw, radius, cx, cy) {
      const p = rotate(vec, yaw, TILT);
      if (p[2] <= 0) return;
      const [x, y] = project(p, radius, cx, cy);
      const size = Math.max(3, radius * 0.022);
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.ink;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }

    /** Draws the globe at `ms` of animation; `still` shows settled arcs. */
    function draw(ms, still) {
      if (!width || !height) return;
      const yaw = yawAt(ms);
      // Leaves room inside the box for the glow and for arcs past the rim.
      const radius = height * 0.44;
      const cx = width / 2;
      const cy = height / 2;
      ctx.clearRect(0, 0, width, height);

      // A thin glow just outside the rim stands in for the atmosphere. It is
      // a ring (even-odd fill): inside its inner radius a radial gradient
      // would paint its first color over the whole disc.
      const reach = radius * colors.glowReach;
      const halo = ctx.createRadialGradient(cx, cy, radius, cx, cy, reach);
      halo.addColorStop(0, colors.line);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = colors.glowAlpha;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, reach, 0, Math.PI * 2);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill("evenodd");
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Land dots, inlined (no allocation per dot per frame).
      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);
      const dot = Math.max(1.5, radius * 0.0125);
      ctx.fillStyle = colors.dot;
      for (let i = 0; i < DOTS.length; i += 3) {
        const x = DOTS[i];
        const y = DOTS[i + 1];
        const z = DOTS[i + 2];
        const x1 = x * cyaw + z * syaw;
        const z1 = -x * syaw + z * cyaw;
        const z2 = y * st + z1 * ct;
        if (z2 <= 0) continue;
        const y2 = y * ct - z1 * st;
        ctx.globalAlpha = 0.18 + 0.62 * z2;
        const size = dot * (0.55 + 0.45 * z2);
        ctx.fillRect(cx + x1 * radius - size / 2, cy - y2 * radius - size / 2, size, size);
      }

      if (still) {
        for (const arc of arcs) {
          drawArc(arc.path.points, 0, 1, yaw, radius, cx, cy);
          drawCity(arc.path.from, yaw, radius, cx, cy);
          drawCity(arc.path.to, yaw, radius, cx, cy);
        }
        ctx.globalAlpha = 1;
        return;
      }

      for (const arc of arcs) {
        const t = (ms - arc.start) / arc.duration;
        drawArc(arc.path.points, t - TAIL, t, yaw, radius, cx, cy);
        drawCity(arc.path.from, yaw, radius, cx, cy);
        if (t >= 1) drawCity(arc.path.to, yaw, radius, cx, cy);
      }

      for (const ring of rings) {
        const t = (ms - ring.start) / RING_MS;
        const p = rotate(ring.at, yaw, TILT);
        if (p[2] <= 0) continue;
        const [x, y] = project(p, radius, cx, cy);
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.07 * t * (0.4 + 0.6 * p[2]), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      clock += last ? Math.min(now - last, 100) : 0;
      last = now;

      const yaw = yawAt(clock);
      while (clock >= nextArc) {
        if (arcs.length < MAX_ARCS) spawnArc(yaw);
        nextArc += between(ARC_GAP_MS, Math.random());
      }
      for (const arc of arcs) {
        if (!arc.landed && clock - arc.start >= arc.duration) {
          arc.landed = true;
          rings.push({ at: arc.path.to, start: clock });
        }
      }
      arcs = arcs.filter((arc) => clock - arc.start < arc.duration * (1 + TAIL));
      rings = rings.filter((ring) => clock - ring.start < RING_MS);

      draw(clock, false);
      raf = requestAnimationFrame(frame);
    }

    function drawStill() {
      // The same routes facing the viewer every time, drawn in full.
      arcs = stillArcs(yawAt(0));
      rings = [];
      draw(0, true);
    }

    /** Starts or stops the loop to match motion settings and visibility. */
    function sync() {
      const run = animate && inView && document.visibilityState === "visible";
      if (run && !raf) {
        // Resume where it paused; with nothing in flight, launch at once.
        last = 0;
        if (arcs.length === 0) nextArc = clock;
        raf = requestAnimationFrame(frame);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (!animate) drawStill();
    }

    const resize = new ResizeObserver(([entry]) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (raf) return;
      if (animate) draw(clock, false);
      else drawStill();
    });
    resize.observe(box);

    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    intersection.observe(box);

    // next-themes flips a class on <html>; re-read the colors when it does.
    const theme = new MutationObserver(() => {
      colors = readColors(probeRef.current);
      if (!raf) draw(clock, !animate);
    });
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    const onMotionChange = () => {
      animate = shouldAnimate(readEnvironment());
      // Drop the still frame's settled arcs before the loop takes over.
      if (animate) {
        arcs = [];
        rings = [];
      }
      sync();
    };
    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", sync);

    sync();

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div aria-hidden="true" className="relative aspect-[1.12]" ref={boxRef}>
      <canvas className="absolute inset-0 size-full" ref={canvasRef} />
      <span className="hidden" ref={probeRef} />
    </div>
  );
}
