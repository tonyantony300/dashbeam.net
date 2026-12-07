// Run: node --test src/components/globe/geo.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  arcPoints,
  pickRoute,
  rotate,
  routeKey,
  shouldAnimate,
  toVec,
} from "./geo.js";

const close = (a, b, eps = 1e-9) =>
  a.every((v, i) => Math.abs(v - b[i]) < eps);
const length = ([x, y, z]) => Math.hypot(x, y, z);

test("toVec puts lat 0, lng 0 toward the viewer and the north pole up", () => {
  assert.ok(close(toVec(0, 0), [0, 0, 1]));
  assert.ok(close(toVec(90, 0), [0, 1, 0]));
  assert.ok(close(toVec(0, 90), [1, 0, 0]));
});

test("rotate by a quarter turn moves the front point to the edge", () => {
  const [, , z] = rotate(toVec(0, 0), Math.PI / 2, 0);
  assert.ok(Math.abs(z) < 1e-9);
});

test("tilt leans the north pole toward the viewer", () => {
  const [, , z] = rotate(toVec(90, 0), 0, 0.3);
  assert.ok(z > 0);
});

test("arcPoints starts and ends on the cities and rises in between", () => {
  const a = [51.5, -0.1];
  const b = [40.7, -74];
  const points = arcPoints(a, b, 32);
  assert.equal(points.length, 33);
  assert.ok(close(points[0], toVec(...a)));
  assert.ok(close(points[32], toVec(...b)));
  assert.ok(length(points[16]) > 1.05);
});

test("longer routes rise higher", () => {
  const short = arcPoints([48.9, 2.4], [52.5, 13.4], 16)[8];
  const long = arcPoints([51.5, -0.1], [-33.9, 151.2], 16)[8];
  assert.ok(length(long) > length(short));
});

const capable = {
  reducedMotion: false,
  saveData: false,
  effectiveType: "4g",
  deviceMemory: 8,
  cores: 8,
  canvas: true,
};

test("shouldAnimate runs on a capable device", () => {
  assert.equal(shouldAnimate(capable), true);
});

test("shouldAnimate runs when the browser hides network and memory hints", () => {
  assert.equal(
    shouldAnimate({ ...capable, effectiveType: undefined, deviceMemory: undefined, saveData: undefined }),
    true,
  );
});

for (const [name, change] of [
  ["reduce motion", { reducedMotion: true }],
  ["Data Saver", { saveData: true }],
  ["slow-2g", { effectiveType: "slow-2g" }],
  ["2g", { effectiveType: "2g" }],
  ["3g", { effectiveType: "3g" }],
  ["2GB of memory", { deviceMemory: 2 }],
  ["2 cores", { cores: 2 }],
  ["no canvas", { canvas: false }],
]) {
  test(`shouldAnimate holds still with ${name}`, () => {
    assert.equal(shouldAnimate({ ...capable, ...change }), false);
  });
}

// A small world for pickRoute: [name, lat, lng].
const WORLD = [
  ["london", 51.5, -0.1],
  ["paris", 48.9, 2.4],
  ["berlin", 52.5, 13.4],
  ["lagos", 6.5, 3.4],
  ["nairobi", -1.3, 36.8],
  ["dubai", 25.2, 55.3],
  ["newYork", 40.7, -74],
  ["saoPaulo", -23.6, -46.6],
  ["tokyo", 35.7, 139.7],
  ["sydney", -33.9, 151.2],
].map(([name, lat, lng]) => ({ name, vec: toVec(lat, lng) }));

const all = () => true;
const degrees = (route) => (route.angle * 180) / Math.PI;

test("routeKey ignores direction", () => {
  assert.equal(routeKey("london", "tokyo"), routeKey("tokyo", "london"));
});

test("pickRoute joins two different facing cities within the distance limits", () => {
  const facing = (city) => city.vec[2] > 0.4; // roughly Europe and Africa
  for (let i = 0; i < 200; i++) {
    const route = pickRoute(WORLD, facing, new Set());
    assert.ok(route, "found a route");
    const [a, b] = [WORLD[route.from], WORLD[route.to]];
    assert.notEqual(route.from, route.to);
    assert.ok(facing(a) && facing(b), `${a.name} to ${b.name} faces the viewer`);
    assert.ok(degrees(route) >= 8 && degrees(route) <= 110, `${degrees(route)} degrees`);
  }
});

test("pickRoute skips excluded pairs, whichever way round", () => {
  const excluded = new Set([routeKey("paris", "lagos"), routeKey("berlin", "london")]);
  const facing = (city) => ["london", "paris", "berlin", "lagos"].includes(city.name);
  for (let i = 0; i < 200; i++) {
    const route = pickRoute(WORLD, facing, excluded);
    if (!route) continue;
    const key = routeKey(WORLD[route.from].name, WORLD[route.to].name);
    assert.ok(!excluded.has(key), key);
  }
});

test("pickRoute gives up when fewer than two cities face the viewer", () => {
  assert.equal(pickRoute(WORLD, (city) => city.name === "tokyo", new Set()), null);
});

test("pickRoute rejects hops shorter than 8 degrees", () => {
  // London and Paris are about 3 degrees apart: the only facing pair.
  const facing = (city) => city.name === "london" || city.name === "paris";
  assert.equal(pickRoute(WORLD, facing, new Set()), null);
});

test("pickRoute spreads across many pairs", () => {
  const seen = new Set();
  for (let i = 0; i < 400; i++) {
    const route = pickRoute(WORLD, all, new Set());
    seen.add(routeKey(WORLD[route.from].name, WORLD[route.to].name));
  }
  assert.ok(seen.size >= 25, `only ${seen.size} distinct pairs`);
});

test("pickRoute can start every route at a given city", () => {
  const london = WORLD.findIndex((city) => city.name === "london");
  for (let i = 0; i < 100; i++) {
    const route = pickRoute(WORLD, all, new Set(), Math.random, london);
    assert.ok(route, "found a route");
    assert.equal(route.from, london);
    assert.notEqual(route.to, london);
    assert.ok(degrees(route) >= 8 && degrees(route) <= 110, `${degrees(route)} degrees`);
  }
});
