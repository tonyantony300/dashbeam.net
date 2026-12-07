# Hero Globe Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the app mock in the home hero with a dotted 2D-canvas globe with arcs, themed white/gray/black, with a still-frame fallback.

**Architecture:** A build-time script turns Natural Earth land into a compact list of dot coordinates. A dependency-free geometry module (pure functions, unit-tested with `node --test`) does projection, arcs and the animate-or-still decision. A client component draws it on a `<canvas>` each frame, reading colors from theme CSS variables.

**Tech Stack:** Next.js 16 / React 19 (JS), Canvas 2D, Node 25 built-in test runner, devDependencies `world-atlas` + `topojson-client` (script only).

**Spec:** `docs/superpowers/specs/2026-12-07-hero-globe-design.md`

## Global Constraints

- No runtime dependencies added; `world-atlas` and `topojson-client` are devDependencies used only by the script.
- Generated dot module under ~30KB raw, about 3,000 points.
- Hero box keeps `aspect-[1.12]`; hero height must not change.
- Colors: dots from `--muted-foreground`, arcs and rings from `--foreground`, updated on theme switch.
- Still frame when: `prefers-reduced-motion: reduce`, Data Saver, connection `slow-2g`/`2g`/`3g`, `deviceMemory <= 2`, `hardwareConcurrency <= 2`, or no 2D canvas.
- Loop pauses off screen and when the tab is hidden; DPR capped at 2.
- Only the home hero changes; `HeroShot` stays for the final CTA and compare pages.
- No em dashes in code comments or copy (user rule).

## Review Focus

- Theme switched while the globe is on screen: colors must update without reload.
- Reduce motion toggled at runtime: animation must stop (or start) without reload.
- Window resized / rotated phone: canvas must stay sharp and the globe centered, no stretch.
- Hero scrolled away and back, tab hidden and shown: loop stops and resumes, no doubled loops.
- Arcs crossing to the back of the globe: hidden segments must not draw through the globe.

---

### Task 1: Land dot data

**Files:**
- Create: `scripts/generate-globe-dots.mjs`
- Create (generated): `src/components/globe/landDots.js`
- Test: `scripts/generate-globe-dots.test.mjs`
- Modify: `package.json` (devDependencies, script `globe:dots`)

**Interfaces:**
- Produces: `export const LAND_DOTS` in `landDots.js`: flat `Int16Array`-compatible number array `[lat10, lng10, ...]` (degrees x10, rounded), so `LAND_DOTS.length / 2` is the dot count.

- [ ] Step 1: Write test: imports `LAND_DOTS`; asserts count between 2500 and 4000; asserts a dot exists within 2 degrees of the Sahara (23, 13) and of central Brazil (-10, -55); asserts no dot within 5 degrees of mid-Pacific (0, -150).
- [ ] Step 2: Run `node --test scripts/generate-globe-dots.test.mjs`, expect FAIL (module missing).
- [ ] Step 3: `pnpm add -D world-atlas topojson-client`; write the script: Fibonacci sphere sampling (N chosen so land yields ~3,000), keep points inside `land-110m.json` land polygons (ray-casting point-in-polygon on lng/lat rings), write the module with a header comment saying it is generated.
- [ ] Step 4: Run `node scripts/generate-globe-dots.mjs` then the test, expect PASS; check file size < 30KB.

### Task 2: Geometry and mode decision

**Files:**
- Create: `src/components/globe/geo.js` (no imports)
- Test: `src/components/globe/geo.test.mjs`

**Interfaces:**
- Produces:
  - `toVec(lat, lng) -> [x, y, z]` unit vector (y up, z toward viewer at lng 0).
  - `rotate([x,y,z], yaw, tilt) -> [x,y,z]` (yaw about y, then tilt about x, radians).
  - `arcPoints(a, b, steps) -> Array<[x,y,z]>` great-circle slerp from latlng `a` to `b`, each lifted by `1 + h * sin(pi*t)` where `h = 0.08 + 0.25 * angle/pi`.
  - `shouldAnimate(env) -> boolean` with `env = { reducedMotion, saveData, effectiveType, deviceMemory, cores, canvas }`.

- [ ] Step 1: Tests: `toVec(0,0)` is `[0,0,1]`, `toVec(90,0)` is `[0,1,0]`; `rotate(toVec(0,0), Math.PI/2, 0)` has z near 0; `arcPoints` first/last points equal the endpoint vectors (within 1e-9), midpoint length > 1; `shouldAnimate` true for a capable env, false for each spec condition individually, true when connection fields are undefined.
- [ ] Step 2: Run `node --test src/components/globe/geo.test.mjs`, expect FAIL.
- [ ] Step 3: Implement.
- [ ] Step 4: Run tests, expect PASS.

### Task 3: Canvas component and hero wiring

**Files:**
- Create: `src/components/HeroGlobe.js`
- Modify: `src/components/HeroSection.js` (swap `HeroShot` for `HeroGlobe` in the hero; drop `useTransferProgress` if unused)

**Interfaces:**
- Consumes: `LAND_DOTS`, `toVec`, `rotate`, `arcPoints`, `shouldAnimate`.
- Produces: `export default function HeroGlobe()`, renders `<div aria-hidden className="relative aspect-[1.12]"><canvas className="absolute inset-0 size-full" /></div>`.

- [ ] Step 1: Implement: precompute dot vectors once; size canvas from ResizeObserver x min(DPR, 2); radius = 0.47 x box height, centered; yaw advances 2pi per 40s; tilt 0.3 rad; draw soft radial glow, then front dots (z > 0) with alpha rising from edge to center, then arcs. Arcs: ~12 city routes, a new one every 800ms, head travels over 2s with a fading tail, pulse ring 1.2s at landing; skip segments with z < 0. Colors read via `getComputedStyle(document.documentElement)` and refreshed by a MutationObserver on `<html class>`. Still mode: one frame with 4 arcs fully drawn. Listen to the reduced-motion media query change. IntersectionObserver plus `visibilitychange` gate the rAF loop (single loop guard).
- [ ] Step 2: Verify in browser: phone/tablet/laptop widths, light and dark, hero height unchanged (compare `main > section` height before/after), reduce motion emulated gives a still frame, scrolling away stops frames (count rAF ticks), no console errors.
- [ ] Step 3: `npx eslint` on touched files passes; `pnpm build` succeeds.
