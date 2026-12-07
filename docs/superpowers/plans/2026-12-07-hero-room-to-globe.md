# Hero Room-to-Globe Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The hero picture opens on a room of devices sharing one Wi-Fi, zooms out to the globe, and back, in a ~18s loop.

**Architecture:** A pure timeline module says which phase is showing and how far through it, and keeps a globe clock that stands still while the room shows. A room module draws the floor, devices, Wi-Fi and local transfers. `HeroGlobe.js` runs the loop and blends the two scenes with a zoom anchored on one city.

**Tech Stack:** Canvas 2D, Node 25 test runner, existing `geo.js`.

**Spec:** `docs/superpowers/specs/2026-12-07-hero-room-to-globe-design.md` (builds on `2026-12-07-hero-globe-design.md`)

## Global Constraints

- No text in the picture; no colors beyond `--muted-foreground`, `--foreground`, `--sheet-line`.
- Same `aspect-[1.12]` box; hero layout unchanged.
- Phases: room 6000ms, zoom out 1600ms, globe 9000ms, zoom in 1600ms.
- Still frame = the room with Wi-Fi rings and two transfers drawn in place.
- Pausing, DPR cap, theme updates and fallbacks behave as today.
- No em dashes in comments or copy.

## Review Focus

- Zoom out must reveal the same city the previous zoom in entered (globe clock frozen in the room).
- Pausing mid-zoom (scroll away) and resuming continues the zoom, no jump.
- Theme switch while the room shows recolors it.
- Phone width (box ~309x276): devices and rings stay inside the box.
- Reduce motion: one still room frame, no loop.

---

### Task 1: Timeline

**Files:** Create `src/components/globe/scene.js`; Test `src/components/globe/scene.test.mjs`

**Interfaces (Produces):**
- `PHASES`: `[{ name: "room", ms: 6000 }, { name: "zoomOut", ms: 1600 }, { name: "globe", ms: 9000 }, { name: "zoomIn", ms: 1600 }]`
- `phaseAt(ms) -> { name, t }` with `t` in [0, 1) within the phase, looping.
- `globeTime(ms) -> number`: ms spent outside the room phase so far.
- `ease(t) -> number`: ease-in-out cubic, `ease(0)=0`, `ease(1)=1`.

- [ ] Tests: `phaseAt(0)` is room t 0; `phaseAt(6800)` is zoomOut t 0.5; `phaseAt(7600)` is globe; `phaseAt(16600)` is zoomIn; `phaseAt(18200)` is room again; `globeTime(3000)` is 0, `globeTime(7600)` is 1600, `globeTime(18200 + 3000)` is 12200; `ease(0.5)` is 0.5.
- [ ] Run, fail, implement, pass.

### Task 2: Route from a given city

**Files:** Modify `src/components/globe/geo.js`; Test `src/components/globe/geo.test.mjs`

**Interfaces:** `pickRoute(cities, isFacing, excluded, random, from?)`: when `from` (an index) is given, every route starts there.

- [ ] Test: with `from` = index of london, 100 picks all have `from` london and respect the distance limits.
- [ ] Run, fail, implement, pass.

### Task 3: Room scene and zoom wiring

**Files:** Create `src/components/globe/room.js`; Modify `src/components/HeroGlobe.js`

**Interfaces (Produces):** `createRoom() -> { update(ms), draw(ctx, view, colors, fade, still) }` where `view = { cx, cy, size, scale }` (room center on screen, base size in px, zoom factor), `fade` multiplies all alphas.

- [ ] Room: 2:1 isometric floor dot grid; router at the back corner with a Wi-Fi mark whose arcs light in turn and floor rings rippling out every 1200ms; laptop left, phone right, Raspberry Pi front, as upright outline icons over a square marker; random direct transfers between the three devices every 1300 to 2000ms, raised arc with bright head and landing pulse.
- [ ] HeroGlobe: drive by `phaseAt(clock)`; globe yaw from `globeTime`; focus city = city nearest the center when a zoom in starts (and at start); zoom scale `14 ** (1 - ease(t))` for zoom out (reverse for zoom in), globe centered on the focus city at full zoom and recentering as it shrinks; room drawn at the focus city's screen point, shrinking and fading out over the first 60% of zoom out (mirror on zoom in); arcs spawn only in the globe phase, the first from the focus city; still mode draws the still room.
- [ ] Verify in browser: full cycle in light and dark, phone width, pause mid-zoom, reduce motion still room, no console errors; eslint and `pnpm build` pass.
