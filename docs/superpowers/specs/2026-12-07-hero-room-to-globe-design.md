# Hero: from a room on one Wi-Fi out to the globe

Builds on `2026-12-07-hero-globe-design.md` (the globe itself is unchanged).

## Why
A globe on its own says "remote transfers". DashBeam is just as much for the
devices in one home: on the same Wi-Fi they find each other and send directly,
no internet needed. The hero picture should show both, local first, without
words and without breaking the page's flat white, gray and black look.

## Approaches
- **1. One picture that zooms between a room and the globe (picked, room
  first).** One focal image at a time; the camera pulls out from a room to the
  whole world, so the story reads "from your living room to anywhere".
- 2. Two tabbed pictures with a switch. Explicit, but adds a control to the
  hero and a crossfade feels like two ideas.
- 3. Globe with a magnifier bubble on one city. Both at once, but busy and the
  devices would be tiny.

Decided by the user: option 1, starting in the room; no caption or other
text, illustration only; Wi-Fi signals must be visible.

## Design
Same canvas, same `aspect-[1.12]` box; the hero layout does not move.

```
 room (~6s)                    zoom out (~1.6s)        globe (~9s)
 · · · · · · · · · · · ·                                  .:::::.
 ·  [laptop]    ((ᯤ))   ·   floor shrinks into one     .:::■:::.
 ·     ╰──────╮ router  ·   city square as the globe    :::: ╯ ::
 ·  [pi]    [phone]     ·   grows around it              ':::::'
 · · · · · · · · · · · ·
```

- **The room:** a floor seen from above at a gentle isometric angle, drawn as
  a dot grid in the land-dot gray. On it, as simple outline icons standing on
  the floor: a laptop, a phone, a Raspberry Pi board, and a router.
- **Wi-Fi:** the router carries the familiar three-arc Wi-Fi mark, and rings
  ripple out from it across the floor (flattened to the floor's angle) every
  ~1.2s, fading as they spread. Ink color, like the globe's landing pulses.
- **Transfers in the room:** files hop directly device to device (laptop to
  phone, phone to Pi, Pi to laptop, in a random order), drawn with the globe's
  bright-head arc, low and short, with a pulse where they land. They do not
  pass through the router: on the same Wi-Fi the devices talk directly.
- **Zoom out:** the room fades and shrinks to a point while the globe grows
  from a very close view of one city's square marker back to its normal size;
  that city sits where the room was. Ease in and out, ~1.6s.
- **Loop:** room ~6s, zoom out, globe ~9s (random arcs as now), then zoom back
  into whichever city is nearest the center at that moment, into the room
  again. A full cycle is about 18s.
- **Colors:** as the globe. Gray for setting (floor dots, device outlines),
  `--foreground` for motion (arcs, rings, Wi-Fi). Both themes.
- **Still frame (reduce motion, Data Saver, slow or low-end devices):** the
  room with two Wi-Fi rings and two transfers drawn in place. My call: the
  room is the opening scene and the part the headline does not already say;
  easy to swap for the globe.
- **Pausing, sharpness, sizing:** unchanged from the globe design.

## Changes after review
- No walls: they cramped the devices. The floor is a little wider and the
  devices sit out toward its four corners.
- Signals leave the room: from the laptop or phone to the router's Wi-Fi
  mark, then up and out of the picture. One leaves early in the room; the
  last leaves just as the zoom out starts, heading the way the first globe
  arc will set off from the room's city, and that arc is already under way
  as the camera pulls back, so one file flies from the room across the world.
  The still frame shows one leaving.
- The Raspberry Pi lies flat as a board (pins, chip, ports, mounting holes)
  instead of standing up, where it read as a radio.

## Non-goals
No text in the picture, no colors beyond the theme's, no change to the hero
copy, buttons, or the final CTA and compare pages.

## Left to the builder
Exact device placement, icon proportions, ring and arc timings, the room's
angle, tuned by eye in both themes and at phone width.
