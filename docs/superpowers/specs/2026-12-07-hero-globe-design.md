# Hero: a dotted globe instead of the app mock

## Why
The headline promises "to anyone, anywhere". A slowly turning globe with files
arcing between cities says that at a glance, in the spirit of the GitHub /
Aceternity globe, but it has to look like the rest of the site (flat white, gray
and black, square sheets) and stay light enough for slow phones.

## Approaches
- A. Aceternity globe as provided (three.js, three-globe, react-three-fiber,
  drei). Closest to the reference, but ~250KB+ of JS plus map data, keeps the
  GPU busy, and needs a separate still image as fallback.
- **B. Our own dotted globe on a 2D canvas (picked).** Land dots precomputed into
  a small data file, rotated and drawn each frame, arcs and pulse rings on top.
  No runtime dependencies, colors straight from the theme, and the same code
  draws the still frame for the fallback. Gives up 3D lighting and hex tiles.
- C. SVG + CSS only. Cheapest, but CSS cannot rotate a sphere, so it becomes a
  flat map sliding behind a mask and reads as fake.
- D. `cobe` (~5KB WebGL dotted globe). Efficient and close in look, but no
  flying arcs, which are the part that says "sending files".

## Design
Where: the home hero only, in the right-hand column where `HeroShot` sits now.
The final CTA and the compare pages keep `HeroShot` (the app mock).

```
 [ text column ............ ]   [      .:::::.        ]
 [ headline / copy / CTAs   ]   [   .::::::::;:.   ●  ]
 [                          ]   [  ::::'  ╭──╮ ::     ]
 [                          ]   [  ':::  ●   ●::'     ]
 [                          ]   [    '::::::::'       ]
```

- **Component:** `src/components/HeroGlobe.js` (client), a `<canvas>` inside a
  box with the same `aspect-[1.12]` as today, so the hero height does not
  change. The globe is centered and sized from the box height. Decorative,
  `aria-hidden`.
- **Land dots:** `scripts/generate-globe-dots.mjs` samples an even grid over
  the sphere, keeps points that fall on land (Natural Earth 110m land via the
  `world-atlas` package, read with `topojson-client`), and writes a compact
  module `src/components/globe/landDots.js` (target: about 3,000 points, under
  ~30KB raw). `world-atlas` and `topojson-client` are devDependencies only;
  nothing ships to the browser but the generated file.
- **Drawing:** orthographic projection, turning west to east (about one turn
  every 40s), tilted so the northern hemisphere faces the viewer a little. Back
  side dots are skipped; front dots fade toward the edge for depth. A soft
  radial gradient stands in for the atmosphere glow.
- **Arcs:** about 12 routes between major cities on every continent. A new arc
  starts every ~0.8s; each draws a short bright head along a raised great-circle
  path (higher for longer routes) over ~2s, then a pulse ring opens where it
  lands. Parts on the back of the globe are hidden.
- **Colors (from the theme variables, updated on theme switch):**
  - light: dots gray (`--muted-foreground`, low alpha), arcs and rings black
    (`--foreground`)
  - dark: dots gray, arcs and rings white (`--foreground` flips)
- **Still frame instead of animation** (draws one frame with a few arcs shown in
  place, no loop) when any of these holds:
  - `prefers-reduced-motion: reduce` (also reacts if it changes)
  - Data Saver on, or connection `slow-2g` / `2g` / `3g`
  - device memory <= 2GB or <= 2 CPU cores
  - no 2D canvas
  Connection and memory hints exist only in Chromium browsers; elsewhere the
  animation runs unless reduce motion is on.
- **Pausing:** the loop stops while the hero is off screen (IntersectionObserver)
  or the tab is hidden, and resumes when it returns.
- **Sharpness:** canvas backing store follows the box size and
  `devicePixelRatio` (capped at 2), redrawn on resize.

## Non-goals
- No drag-to-rotate or other interaction (can be added later).
- No 3D lighting, hex tiles or WebGL.
- No change to the final CTA, compare pages, or the hero text and buttons.

## Left to the builder
Exact city list, dot spacing, alphas and timings, tuned by eye in both themes.

## Check
In the browser at phone, tablet and laptop widths, in light and dark: the globe
sits inside its box with the hero height unchanged, arcs read clearly, the
still frame appears with reduce motion emulated, the loop stops when scrolled
away, no console errors, lint passes.
