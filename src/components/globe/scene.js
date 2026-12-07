// The hero picture's loop: a room of devices on one Wi-Fi, a zoom out to the
// globe, the globe, and a zoom back in. No imports: tested with `node --test`.

export const PHASES = [
  { name: "room", ms: 6000 },
  { name: "zoomOut", ms: 1600 },
  { name: "globe", ms: 9000 },
  { name: "zoomIn", ms: 1600 },
];

const CYCLE = PHASES.reduce((sum, phase) => sum + phase.ms, 0);
const ROOM = PHASES[0].ms;

/** The phase showing at `ms` into the loop, and how far through it (0 to 1). */
export function phaseAt(ms) {
  let rest = ms % CYCLE;
  for (const phase of PHASES) {
    if (rest < phase.ms) return { name: phase.name, t: rest / phase.ms };
    rest -= phase.ms;
  }
  return { name: PHASES[0].name, t: 0 };
}

/**
 * Milliseconds of globe time at `ms` into the loop: it only runs outside the
 * room phase, so the globe turns no further while the room shows and the
 * zoom out leaves from the city the zoom in entered.
 */
export function globeTime(ms) {
  const cycles = Math.floor(ms / CYCLE);
  const within = ms % CYCLE;
  return cycles * (CYCLE - ROOM) + Math.max(0, within - ROOM);
}

/** Ease in and out (cubic): slow start, slow finish. */
export function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}
