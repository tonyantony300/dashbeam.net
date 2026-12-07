// Run: node --test src/components/globe/scene.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { ease, globeTime, phaseAt, PHASES } from "./scene.js";

const near = (a, b) => Math.abs(a - b) < 1e-9;

test("the loop is room, zoom out, globe, zoom in, about 18 seconds", () => {
  assert.deepEqual(
    PHASES.map((p) => p.name),
    ["room", "zoomOut", "globe", "zoomIn"],
  );
  assert.equal(
    PHASES.reduce((sum, p) => sum + p.ms, 0),
    18200,
  );
});

test("phaseAt names the phase and how far through it", () => {
  assert.deepEqual(phaseAt(0), { name: "room", t: 0 });
  const half = phaseAt(6800);
  assert.equal(half.name, "zoomOut");
  assert.ok(near(half.t, 0.5));
  assert.equal(phaseAt(7600).name, "globe");
  assert.equal(phaseAt(16600).name, "zoomIn");
});

test("phaseAt loops back to the room", () => {
  assert.deepEqual(phaseAt(18200), { name: "room", t: 0 });
  assert.equal(phaseAt(18200 + 7000).name, "zoomOut");
});

test("globeTime stands still while the room shows", () => {
  assert.equal(globeTime(0), 0);
  assert.equal(globeTime(3000), 0);
  assert.equal(globeTime(6000), 0);
  assert.equal(globeTime(7600), 1600);
  assert.equal(globeTime(18200), 12200);
  assert.equal(globeTime(18200 + 3000), 12200);
  assert.equal(globeTime(18200 + 7600), 12200 + 1600);
});

test("ease runs from 0 to 1, symmetric about the middle", () => {
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  assert.ok(near(ease(0.5), 0.5));
  assert.ok(ease(0.1) < 0.1, "starts slow");
  assert.ok(ease(0.9) > 0.9, "ends slow");
});
