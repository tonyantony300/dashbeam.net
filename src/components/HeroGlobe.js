"use client";

import { useEffect, useRef } from "react";
import { LAND_DOTS } from "@/components/globe/landDots";
import { createRoom, OUT_MS, wifiOffset } from "@/components/globe/room";
import { ease, globeTime, phaseAt, PHASES } from "@/components/globe/scene";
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
// How much closer the camera is to the globe in the room. Much more and the
// middle of the zoom shows only a few far-apart dots.
const ZOOM = 6;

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
 * The hero picture, on a 2D canvas: a room of devices on one Wi-Fi with files
 * hopping between them, then a zoom out to a dotted globe turning slowly with
 * files arcing between cities, then back in, on an ~18s loop. On reduced
 * motion, Data Saver, slow connections and low-end devices it draws one still
 * frame of the room instead. The loop stops while the picture is off screen or
 * the tab is hidden.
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
    const room = createRoom();
    let colors = readColors(probeRef.current);
    let animate = shouldAnimate(readEnvironment());
    let inView = true;
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0; // timestamp of the previous frame, 0 when paused
    let clock = 0; // ms of animation played, frozen while paused
    let phase = phaseAt(0);
    let nextArc = 0;
    let arcs = []; // { path, start, duration, landed }
    let rings = []; // { at, start }
    let recent = []; // routeKeys of the last RECENT arcs, newest last
    let fade = 1; // multiplies every globe alpha while it fades in or out

    const yawAt = (ms) => -START_LNG * (Math.PI / 180) + (ms / TURN_MS) * 2 * Math.PI;
    const alpha = (value) => {
      ctx.globalAlpha = value * fade;
    };

    // Cities too near the rim would fly arcs that hook out past the edge.
    const facing = (vec, yaw) => rotate(vec, yaw, TILT)[2] > 0.25;
    const between = ([low, high], share) => low + (high - low) * share;

    /** The city nearest the middle of the picture: where the zooms anchor. */
    function nearestCity(yaw) {
      let best = 0;
      let bestZ = -2;
      CITY_LIST.forEach((city, i) => {
        const z = rotate(city.vec, yaw, TILT)[2];
        if (z > bestZ) {
          bestZ = z;
          best = i;
        }
      });
      return best;
    }
    let focus = nearestCity(yawAt(0));
    let departure = null; // the arc that carries the room's last signal out

    /**
     * An arc between two random cities facing the viewer, skipping pairs in
     * flight or flown in the last RECENT arcs, or, given `start`, from that
     * city. Longer routes fly longer, so arcs do not move in step.
     */
    function pickArc(yaw, start) {
      const excluded = new Set(recent);
      for (const arc of arcs) excluded.add(routeKey(...arc.path.cities));
      const isFacing = (city) => facing(city.vec, yaw);
      const route =
        pickRoute(CITY_LIST, isFacing, excluded, Math.random, start) ??
        pickRoute(CITY_LIST, isFacing, excluded);
      if (!route) return null;
      return {
        path: pathFor(CITY_LIST[route.from].name, CITY_LIST[route.to].name),
        start: clock,
        duration: between(ARC_MS, Math.min(1, route.angle / (Math.PI / 2))),
        landed: false,
      };
    }

    function launchArc(arc) {
      arcs.push(arc);
      recent = [...recent, routeKey(...arc.path.cities)].slice(-RECENT);
    }

    /** Screen direction an arc sets off in from its city (radians, up < 0). */
    function heading(arc, yaw) {
      const [x1, y1] = rotate(arc.path.points[0], yaw, TILT);
      const [x2, y2] = rotate(arc.path.points[6], yaw, TILT);
      return Math.atan2(-(y2 - y1), x2 - x1);
    }

    /**
     * Opens the room that starts at `roomStart`: one signal leaves early in a
     * random upward direction, and the last leaves just as the zoom out
     * begins, heading the way the first globe arc will, so the file seems to
     * fly out of the room and on across the world. Routes that set off
     * upward are preferred, so the signal rises out rather than sinking.
     */
    function openRoom(roomStart) {
      const yaw = yawAt(globeTime(roomStart));
      departure = null;
      for (let i = 0; i < 8; i++) {
        const arc = pickArc(yaw, focus);
        if (!arc || arc.path.cities[0] !== CITY_LIST[focus].name) continue;
        departure = { arc, angle: heading(arc, yaw) };
        if (Math.sin(departure.angle) < -0.25) break;
      }
      const outgoing = [{ at: roomStart + 1400, angle: -Math.PI / 2 + (Math.random() - 0.5) * 1.2 }];
      if (departure) {
        outgoing.push({ at: roomStart + PHASES[0].ms - OUT_MS, angle: departure.angle });
      }
      room.reset(roomStart, outgoing);
    }
    openRoom(0);

    /** One stroke per segment of `points` from index `a` to `b`. */
    function strokeSegments(points, a, b, globe, alphaAt) {
      for (let i = a; i < b; i++) {
        const p = rotate(points[i], globe.yaw, TILT);
        const q = rotate(points[i + 1], globe.yaw, TILT);
        if (!visible(p) || !visible(q)) continue;
        alpha(alphaAt(i));
        ctx.beginPath();
        ctx.moveTo(globe.cx + p[0] * globe.radius, globe.cy - p[1] * globe.radius);
        ctx.lineTo(globe.cx + q[0] * globe.radius, globe.cy - q[1] * globe.radius);
        ctx.stroke();
      }
    }

    /**
     * A faint trace of the whole route, with a bright segment running from
     * `from` to `to` (shares of the route, clamped) on top of it.
     */
    function drawArc(points, from, to, globe) {
      const a = Math.floor(Math.max(0, from) * ARC_STEPS);
      const b = Math.ceil(Math.min(1, to) * ARC_STEPS);
      ctx.strokeStyle = colors.ink;
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(1, globe.base * 0.005);
      strokeSegments(points, 0, ARC_STEPS, globe, () => 0.14);
      ctx.lineWidth = Math.max(1.5, globe.base * 0.01);
      // Brighter toward the head, so the arc reads as moving.
      strokeSegments(points, a, b, globe, (i) => 0.1 + 0.9 * ((i - a) / Math.max(1, b - a)));
    }

    function drawCity(vec, globe) {
      const p = rotate(vec, globe.yaw, TILT);
      if (p[2] <= 0) return;
      const size = Math.max(3, globe.base * 0.022);
      alpha(1);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(
        globe.cx + p[0] * globe.radius - size / 2,
        globe.cy - p[1] * globe.radius - size / 2,
        size,
        size,
      );
    }

    /**
     * The globe at `globe` = { yaw, cx, cy, radius, base, arcFade }: center
     * and radius on screen (radius grows while zoomed in), the radius at rest,
     * which line widths and markers follow so they do not balloon with the
     * zoom, and how far the arcs have faded (1 fully shown).
     */
    function drawGlobe(globe) {
      const { cx, cy, radius, base } = globe;

      // A thin glow just outside the rim stands in for the atmosphere. It is
      // a ring (even-odd fill): inside its inner radius a radial gradient
      // would paint its first color over the whole disc.
      const reach = radius * colors.glowReach;
      const halo = ctx.createRadialGradient(cx, cy, radius, cx, cy, reach);
      halo.addColorStop(0, colors.line);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      alpha(colors.glowAlpha);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, reach, 0, Math.PI * 2);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill("evenodd");
      alpha(1);
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Land dots, inlined (no allocation per dot per frame). They grow a
      // little as the camera nears, but not with the full zoom.
      const cyaw = Math.cos(globe.yaw);
      const syaw = Math.sin(globe.yaw);
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);
      const dot = Math.max(1.5, base * 0.0125 * Math.min(2.5, Math.sqrt(radius / base)));
      ctx.fillStyle = colors.dot;
      for (let i = 0; i < DOTS.length; i += 3) {
        const x = DOTS[i];
        const y = DOTS[i + 1];
        const z = DOTS[i + 2];
        const x1 = x * cyaw + z * syaw;
        const z1 = -x * syaw + z * cyaw;
        const z2 = y * st + z1 * ct;
        if (z2 <= 0) continue;
        const sx = cx + x1 * radius;
        const sy = cy - (y * ct - z1 * st) * radius;
        if (sx < -dot || sy < -dot || sx > width + dot || sy > height + dot) continue;
        alpha(0.18 + 0.62 * z2);
        const size = dot * (0.55 + 0.45 * z2);
        ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
      }

      // Arcs fade on their own: fully shown through the zoom out (the room's
      // signal carrying on), but gone early in the zoom in, where magnified
      // with the globe they would streak across the picture.
      const globeFade = fade;
      fade = globe.arcFade;
      for (const arc of arcs) {
        const t = (clock - arc.start) / arc.duration;
        drawArc(arc.path.points, t - TAIL, t, globe);
        drawCity(arc.path.from, globe);
        if (t >= 1) drawCity(arc.path.to, globe);
      }

      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 1;
      for (const ring of rings) {
        const t = (clock - ring.start) / RING_MS;
        const p = rotate(ring.at, globe.yaw, TILT);
        if (p[2] <= 0) continue;
        alpha(1 - t);
        ctx.beginPath();
        ctx.arc(
          cx + p[0] * radius,
          cy - p[1] * radius,
          base * 0.07 * t * (0.4 + 0.6 * p[2]),
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      fade = globeFade;
      ctx.globalAlpha = 1;
    }

    /**
     * Paints the current moment. `zoom` runs from 0 (in the room: the camera
     * close on the focus city) to 1 (the whole globe). The room's city is
     * pinned to the router's Wi-Fi mark, not the room's middle: signals in
     * and out of the house pass through the router, so globe arcs to and
     * from the city must too. With the room centered, the globe is placed so
     * the city sits on that mark at full zoom, and settles back to center as
     * it shrinks; the room shrinks with it, router on the city, fading out
     * early while the globe fades in.
     */
    function render() {
      if (!width || !height) return;
      const zoom =
        phase.name === "room"
          ? 0
          : phase.name === "zoomOut"
            ? ease(phase.t)
            : phase.name === "globe"
              ? 1
              : 1 - ease(phase.t);
      const yaw = yawAt(globeTime(clock));
      const base = height * 0.44;
      const scale = ZOOM ** (1 - zoom);
      const radius = base * scale;
      const pull = (scale - 1) / (ZOOM - 1); // 1 pinned on the city, 0 globe centered
      const [fx, fy] = rotate(CITY_LIST[focus].vec, yaw, TILT);
      const [wx, wy] = wifiOffset(height); // the Wi-Fi mark, from the room's center
      const cx = width / 2 + pull * (wx - fx * radius);
      const cy = height / 2 + pull * (wy + fy * radius);
      // Where the city lands on screen, and the room drawn so its Wi-Fi mark
      // sits there at the room's current size.
      const cityX = cx + fx * radius;
      const cityY = cy - fy * radius;
      const roomScale = scale / ZOOM;

      ctx.clearRect(0, 0, width, height);
      // The two cross over: the globe is half in by the time the room is
      // half gone, so the picture never empties mid-zoom.
      fade = ease(Math.min(1, zoom / 0.4));
      const arcFade =
        phase.name === "zoomIn" ? Math.max(0, Math.min(1, (zoom - 0.7) / 0.3)) : 1;
      if (fade > 0 || arcs.length > 0) drawGlobe({ yaw, cx, cy, radius, base, arcFade });
      fade = 1;

      const roomFade = 1 - Math.min(1, zoom / 0.55);
      room.draw(
        ctx,
        clock,
        { cx: cityX - wx * roomScale, cy: cityY - wy * roomScale, size: height, scale: roomScale },
        colors,
        roomFade,
        false,
      );
    }

    function frame(now) {
      clock += last ? Math.min(now - last, 100) : 0;
      last = now;

      const next = phaseAt(clock);
      if (next.name !== phase.name) {
        canvas.dataset.phase = next.name; // for tests and debugging
        const yaw = yawAt(globeTime(clock));
        // Zoom into whichever city is nearest the middle right now.
        if (next.name === "zoomIn") focus = nearestCity(yaw);
        if (next.name === "room") openRoom(clock - next.t * PHASES[0].ms);
        // The room's last signal carries on as the first arc out of its
        // city, already a little way along so it picks up where the signal
        // left the picture.
        if (next.name === "zoomOut" && departure) {
          launchArc({ ...departure.arc, start: clock - departure.arc.duration * 0.12 });
          departure = null;
        }
        if (next.name === "globe") nextArc = clock + between(ARC_GAP_MS, Math.random());
      }
      phase = next;

      if (phase.name === "room") room.update(clock);
      if (phase.name === "globe") {
        const yaw = yawAt(globeTime(clock));
        while (clock >= nextArc) {
          if (arcs.length < MAX_ARCS) {
            const arc = pickArc(yaw);
            if (arc) launchArc(arc);
          }
          nextArc += between(ARC_GAP_MS, Math.random());
        }
      }
      for (const arc of arcs) {
        if (!arc.landed && clock - arc.start >= arc.duration) {
          arc.landed = true;
          rings.push({ at: arc.path.to, start: clock });
        }
      }
      arcs = arcs.filter((arc) => clock - arc.start < arc.duration * (1 + TAIL));
      rings = rings.filter((ring) => clock - ring.start < RING_MS);

      render();
      raf = requestAnimationFrame(frame);
    }

    /** The still frame: the room, with its Wi-Fi and two transfers settled. */
    function drawStill() {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      room.draw(ctx, 0, { cx: width / 2, cy: height / 2, size: height, scale: 1 }, colors, 1, true);
    }

    const paint = () => (animate ? render() : drawStill());

    /** Starts or stops the loop to match motion settings and visibility. */
    function sync() {
      const run = animate && inView && document.visibilityState === "visible";
      if (run && !raf) {
        last = 0; // resume where it paused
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
      if (!raf) paint();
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
      if (!raf) paint();
    });
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    const onMotionChange = () => {
      animate = shouldAnimate(readEnvironment());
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
