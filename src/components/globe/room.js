// The room scene of the hero picture: a few devices on one Wi-Fi, seen from
// above at an isometric angle. Same vocabulary as the globe: gray dots and
// outlines for the setting, the ink color for motion (Wi-Fi, transfers).

/**
 * Floor positions, in floor units (-1 to 1 on both axes), spread toward the
 * four corners so the devices have room between them.
 */
const PLACES = {
  router: [-0.78, -0.78], // back corner
  laptop: [-0.72, 0.66], // left
  phone: [0.66, -0.72], // right
  pi: [0.72, 0.72], // front
};
const SENDERS = ["laptop", "phone", "pi"];

const FLOOR_STEPS = 12; // dot rows across the floor
const RING_EVERY_MS = 1200;
const RING_MS = 3000;
const RING_REACH = 1.7; // floor units
const HOP_GAP_MS = [900, 1700];
const HOP_MS = 1100;
const HOP_TAIL = 0.6;
const LAND_MS = 900;
const CURVE_STEPS = 32;
export const OUT_MS = 1800; // a signal leaving: device to router, then out
const OUT_TAIL = 0.45;
const OUT_STEPS = [14, 26]; // points on the hop to the router, and beyond it

const between = ([low, high], share) => low + (high - low) * share;

/**
 * Where everything sits for a room drawn at `view` ({ cx, cy, size, scale }):
 * the floor's half-width `a` (and half-height `b`), the icon unit `px`, the
 * device marker size, a floor-to-screen mapping, and the router's floor point
 * and Wi-Fi mark on screen.
 */
function layout(view) {
  const unit = view.size * view.scale;
  const a = unit * 0.255; // half the floor's width, along each axis
  const b = a / 2;
  const oy = view.cy + unit * 0.07; // icons stand above, so sit a bit low
  const px = a / 75; // icon unit
  const marker = Math.max(2.5, a * 0.03);
  const floor = (u, v) => [view.cx + (u - v) * a, oy + (u + v) * b];
  const router = floor(...PLACES.router);
  const wifi = [router[0], router[1] - marker - 34 * px];
  return { unit, a, b, px, marker, floor, router, wifi };
}

/**
 * Where the router's Wi-Fi mark sits relative to the room's center, in px,
 * for a room filling a box `size` px tall. Signals in and out of the house
 * pass through it, so the globe pins the room's city there.
 */
export function wifiOffset(size) {
  const [x, y] = layout({ cx: 0, cy: 0, size, scale: 1 }).wifi;
  return [x, y];
}

/**
 * A room with its own transfers. `update(ms)` launches and retires them while
 * the room shows; `draw` paints the room at any zoom and fade. Besides hops
 * between the devices, signals leave the room: from a device to the router,
 * then up and out in a given screen direction (radians, 0 = right, negative
 * is up), on the schedule given to `reset`.
 */
export function createRoom() {
  let hops = []; // { from, to, start }
  let lands = []; // { at, start }
  let outs = []; // { from, angle, start }
  let plan = []; // { at, angle }: signals still to send out
  let nextHop = 0;
  let lastPair = "";

  function launch(ms) {
    let from;
    let to;
    do {
      from = SENDERS[Math.floor(Math.random() * SENDERS.length)];
      to = SENDERS[Math.floor(Math.random() * SENDERS.length)];
    } while (from === to || `${from}>${to}` === lastPair);
    lastPair = `${from}>${to}`;
    hops.push({ from, to, start: ms });
  }

  return {
    /**
     * Starts the room afresh: first hop shortly after it appears, and
     * `outgoing` ([{ at, angle }]) as the signals that leave it.
     */
    reset(ms, outgoing = []) {
      hops = [];
      lands = [];
      outs = [];
      plan = [...outgoing];
      nextHop = ms + 500;
    },

    update(ms) {
      while (ms >= nextHop) {
        launch(nextHop);
        nextHop += between(HOP_GAP_MS, Math.random());
      }
      for (const out of plan.filter((p) => ms >= p.at)) {
        // The Pi sits straight below the router on screen, so its hop there
        // would be a bare vertical stroke; signals leave from the sides.
        const from = Math.random() < 0.5 ? "laptop" : "phone";
        outs.push({ from, angle: out.angle, start: out.at });
      }
      plan = plan.filter((p) => ms < p.at);
      outs = outs.filter((out) => ms - out.start < OUT_MS * (1 + OUT_TAIL));
      for (const hop of hops) {
        if (!hop.landed && ms - hop.start >= HOP_MS) {
          hop.landed = true;
          lands.push({ at: hop.to, start: ms });
        }
      }
      hops = hops.filter((hop) => ms - hop.start < HOP_MS * (1 + HOP_TAIL));
      lands = lands.filter((land) => ms - land.start < LAND_MS);
    },

    /**
     * `view` is { cx, cy, size, scale }: the room's center on screen, the box
     * height in px, and the zoom (1 fills the box). `fade` scales every alpha.
     * `still` draws a settled frame: two rings and two finished transfers.
     */
    draw(ctx, ms, view, colors, fade, still) {
      const { unit, a, b, px, marker, floor, router, wifi } = layout(view);
      if (unit < 4 || fade <= 0) return;
      const alpha = (value) => {
        ctx.globalAlpha = value * fade;
      };

      // The floor, as a dot grid.
      const dot = Math.max(1.2, a * 0.02);
      ctx.fillStyle = colors.dot;
      for (let i = 0; i <= FLOOR_STEPS; i++) {
        for (let j = 0; j <= FLOOR_STEPS; j++) {
          const u = -1 + (2 * i) / FLOOR_STEPS;
          const v = -1 + (2 * j) / FLOOR_STEPS;
          const [x, y] = floor(u, v);
          // Fade toward the front edges, so the floor recedes into the page.
          alpha(0.5 - 0.22 * Math.max(0, (u + v) / 2));
          ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
        }
      }

      // Wi-Fi rings spreading across the floor from the router. A floor
      // circle seen at this angle is an ellipse; clip to the floor so the
      // signal fills the room without spilling past it.
      const [rx, ry] = router;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(...floor(-1, -1));
      ctx.lineTo(...floor(1, -1));
      ctx.lineTo(...floor(1, 1));
      ctx.lineTo(...floor(-1, 1));
      ctx.closePath();
      ctx.clip();
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = Math.max(1, a * 0.01);
      const rings = still
        ? [0.3, 0.62]
        : Array.from({ length: Math.ceil(RING_MS / RING_EVERY_MS) }, (_, i) => {
            const age = (ms % RING_EVERY_MS) + i * RING_EVERY_MS;
            return age / RING_MS;
          }).filter((t) => t < 1);
      for (const t of rings) {
        const r = RING_REACH * t;
        alpha(0.45 * (1 - t) ** 1.5);
        ctx.beginPath();
        ctx.ellipse(rx, ry, r * Math.SQRT2 * a, r * Math.SQRT2 * b, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Devices: outline icons standing on the floor over an ink marker. The
      // Raspberry Pi is a bare board, so it lies flat on the floor instead
      // (stood up, a board with a row of pins reads as a radio), with its
      // chip as the marker.
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const [name, place] of Object.entries(PLACES)) {
        const [x, y] = floor(...place);
        ctx.strokeStyle = colors.dot;
        ctx.fillStyle = colors.dot;
        ctx.lineWidth = Math.max(1, a * 0.013);
        alpha(0.95);
        if (name === "pi") drawBoard(ctx, floor, place, px);
        else ICONS[name](ctx, x, y - marker, px);
        alpha(1);
        ctx.fillStyle = colors.ink;
        ctx.fillRect(x - marker / 2, y - marker / 2, marker, marker);
      }

      // The router's Wi-Fi mark: arcs light up from the inside out.
      const [wx, wy] = wifi;
      const lit = still ? 3 : Math.floor((ms % RING_EVERY_MS) / (RING_EVERY_MS / 4));
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = Math.max(1.25, a * 0.016);
      for (let i = 0; i < 3; i++) {
        alpha(i < lit ? 1 : 0.25);
        ctx.beginPath();
        ctx.arc(wx, wy, (5 + 5 * i) * px, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();
      }
      alpha(1);
      ctx.fillStyle = colors.ink;
      ctx.beginPath();
      ctx.arc(wx, wy, 1.8 * px, 0, Math.PI * 2);
      ctx.fill();

      // Transfers hop straight from device to device, not via the router.
      const anchor = (name) => {
        const [x, y] = floor(...PLACES[name]);
        // Just above the flat board; above the others' screens.
        return [x, y - marker - (name === "pi" ? 8 : 22) * px];
      };
      const shown = still
        ? [
            // Both clear of the router, which a laptop-phone arc crosses.
            { from: "phone", to: "pi", head: 1, tail: 0 },
            { from: "pi", to: "laptop", head: 1, tail: 0 },
          ]
        : hops.map((hop) => {
            const t = (ms - hop.start) / HOP_MS;
            return { from: hop.from, to: hop.to, head: Math.min(1, t), tail: Math.max(0, t - HOP_TAIL) };
          });
      for (const hop of shown) {
        const points = curve(anchor(hop.from), anchor(hop.to), px);
        strokeRun(ctx, points, 0, CURVE_STEPS, colors.ink, Math.max(1, a * 0.006), () => 0.14 * fade);
        const lo = Math.floor(hop.tail * CURVE_STEPS);
        const hi = Math.ceil(hop.head * CURVE_STEPS);
        strokeRun(ctx, points, lo, hi, colors.ink, Math.max(1.5, a * 0.014), (i) =>
          (0.1 + 0.9 * ((i - lo) / Math.max(1, hi - lo))) * fade,
        );
      }
      // Signals leaving the room: to the router's Wi-Fi mark, then up and out
      // well past the edge of the picture, so the head leaves the frame.
      const reach = unit * 1.4;
      const leaving = still
        ? [{ from: "laptop", angle: -1.05, head: 1, tail: 0 }]
        : outs.map((out) => {
            const t = (ms - out.start) / OUT_MS;
            return { ...out, head: Math.min(1, t), tail: Math.max(0, t - OUT_TAIL) };
          });
      for (const out of leaving) {
        const [ex, ey] = [wx + Math.cos(out.angle) * reach, wy + Math.sin(out.angle) * reach];
        const lift = [wx + Math.cos(out.angle) * reach * 0.5, wy + Math.sin(out.angle) * reach * 0.5 - reach * 0.12];
        const points = [
          ...curve(anchor(out.from), [wx, wy], px, OUT_STEPS[0]),
          ...quadratic([wx, wy], lift, [ex, ey], OUT_STEPS[1]).slice(1),
        ];
        const steps = points.length - 1;
        strokeRun(ctx, points, 0, steps, colors.ink, Math.max(1, a * 0.006), () => 0.14 * fade);
        const lo = Math.floor(out.tail * steps);
        const hi = Math.ceil(out.head * steps);
        strokeRun(ctx, points, lo, hi, colors.ink, Math.max(1.5, a * 0.014), (i) =>
          (0.1 + 0.9 * ((i - lo) / Math.max(1, hi - lo))) * fade,
        );
      }

      if (!still) {
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = Math.max(1, a * 0.01);
        for (const land of lands) {
          const t = (ms - land.start) / LAND_MS;
          const [x, y] = anchor(land.at);
          alpha(1 - t);
          ctx.beginPath();
          ctx.arc(x, y, 16 * px * t, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/** A raised curve from `p` to `q` in screen space, as `steps` + 1 points. */
function curve([x1, y1], [x2, y2], px, steps = CURVE_STEPS) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.35 - 12 * px;
  return quadratic([x1, y1], [mx, my], [x2, y2], steps);
}

/** A quadratic Bezier from `p` through control `c` to `q`, as `steps` + 1 points. */
function quadratic([x1, y1], [cx, cy], [x2, y2], steps) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = 1 - t;
    points.push([s * s * x1 + 2 * s * t * cx + t * t * x2, s * s * y1 + 2 * s * t * cy + t * t * y2]);
  }
  return points;
}

/** Strokes segments `from` to `to` of `points`, each with its own alpha. */
function strokeRun(ctx, points, from, to, color, width, alphaAt) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  for (let i = from; i < to; i++) {
    ctx.globalAlpha = alphaAt(i);
    ctx.beginPath();
    ctx.moveTo(...points[i]);
    ctx.lineTo(...points[i + 1]);
    ctx.stroke();
  }
}

/** Rounded rectangle outline. */
function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

/**
 * A Raspberry Pi lying flat on the floor at `place`, drawn through `floor`
 * (floor units to screen) so it shares the room's angle: the board and its
 * thickness, a mounting hole in each corner, the double row of GPIO pins
 * along one long edge between them, the chip in the middle, and three ports
 * jutting past a short edge.
 */
function drawBoard(ctx, floor, [u, v], p) {
  const W = 0.19; // half the board's length (floor units, along u)
  const H = 0.125; // half its width (along v)
  const at = (du, dv) => floor(u + du, v + dv);
  const outline = (points) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.stroke();
  };
  const plate = (u1, v1, u2, v2) => outline([at(u1, v1), at(u2, v1), at(u2, v2), at(u1, v2)]);

  // Thickness: the two edges facing the viewer, repeated a little lower.
  const depth = 2.5 * p;
  const front = [at(-W, H), at(W, H), at(W, -H)];
  ctx.beginPath();
  front.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + depth) : ctx.moveTo(x, y + depth)));
  for (const [x, y] of front) {
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + depth);
  }
  ctx.stroke();
  plate(-W, -H, W, H);

  // Ports (two USB, one Ethernet) jutting past the short edge.
  for (const dv of [-0.072, 0, 0.072]) plate(W - 0.045, dv - 0.028, W + 0.035, dv + 0.028);

  // Mounting holes in the corners.
  for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [x, y] = at(du * (W - 0.028), dv * (H - 0.028));
    ctx.beginPath();
    ctx.arc(x, y, 1.3 * p, 0, Math.PI * 2);
    ctx.stroke();
  }

  // GPIO header: two rows of pins along the far long edge.
  const pin = 1.3 * p;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 10; i++) {
      const [x, y] = at(-0.125 + i * 0.028, -H + 0.03 + row * 0.024);
      ctx.fillRect(x - pin / 2, y - pin / 2, pin, pin);
    }
  }

  // The chip; the device marker sits in its middle.
  plate(-0.05, -0.04, 0.05, 0.06);
}

/** Each icon stands with its base at (x, y); `p` is one icon unit. */
const ICONS = {
  laptop(ctx, x, y, p) {
    box(ctx, x - 16 * p, y - 27 * p, 32 * p, 21 * p, 2 * p); // lid
    ctx.beginPath(); // base
    ctx.moveTo(x - 20 * p, y - 6 * p);
    ctx.lineTo(x + 20 * p, y - 6 * p);
    ctx.lineTo(x + 23 * p, y - 2 * p);
    ctx.lineTo(x - 23 * p, y - 2 * p);
    ctx.closePath();
    ctx.stroke();
  },

  phone(ctx, x, y, p) {
    box(ctx, x - 7.5 * p, y - 30 * p, 15 * p, 28 * p, 3 * p);
    ctx.beginPath(); // speaker
    ctx.moveTo(x - 2.5 * p, y - 26.5 * p);
    ctx.lineTo(x + 2.5 * p, y - 26.5 * p);
    ctx.stroke();
  },

  router(ctx, x, y, p) {
    box(ctx, x - 15 * p, y - 11 * p, 30 * p, 9 * p, 2.5 * p); // body
    ctx.beginPath(); // antennas
    ctx.moveTo(x - 9 * p, y - 11 * p);
    ctx.lineTo(x - 11 * p, y - 24 * p);
    ctx.moveTo(x + 9 * p, y - 11 * p);
    ctx.lineTo(x + 11 * p, y - 24 * p);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      // status lights
      ctx.strokeRect(x - 9 * p + i * 4 * p, y - 7.5 * p, 1.4 * p, 1.4 * p);
    }
  },
};
