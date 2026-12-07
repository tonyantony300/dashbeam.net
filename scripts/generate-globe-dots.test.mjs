// Run: node --test scripts/generate-globe-dots.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { LAND_DOTS } from "../src/components/globe/landDots.js";

const dots = [];
for (let i = 0; i < LAND_DOTS.length; i += 2) {
  dots.push([LAND_DOTS[i] / 10, LAND_DOTS[i + 1] / 10]);
}

/** Great-circle distance in degrees. */
function distance([lat1, lng1], [lat2, lng2]) {
  const r = Math.PI / 180;
  const c =
    Math.sin(lat1 * r) * Math.sin(lat2 * r) +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lng1 - lng2) * r);
  return Math.acos(Math.min(1, Math.max(-1, c))) / r;
}

const near = (point, degrees) => dots.some((d) => distance(d, point) <= degrees);

test("has about 3,000 dots", () => {
  assert.ok(dots.length >= 2500 && dots.length <= 4000, `got ${dots.length}`);
});

test("covers land", () => {
  assert.ok(near([23, 13], 2), "Sahara");
  assert.ok(near([-10, -55], 2), "central Brazil");
  assert.ok(near([60, 90], 2), "Siberia");
  assert.ok(near([-25, 134], 2), "central Australia");
});

test("leaves the open ocean empty", () => {
  assert.ok(!near([0, -150], 5), "mid-Pacific");
  assert.ok(!near([-30, -20], 5), "south Atlantic");
});
