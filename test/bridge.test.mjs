// Bridge experiments (T17): snap-off struts and a thicker lip. Off by default; reference values untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module from "manifold-3d";
import { buildFrame, derive, strutXs } from "../src/core.js";
import { closedSolid } from "../src/export.js";
import { byId } from "../src/styles/index.js";

const M = await Module(); M.setup();
const deco = byId("art-deco");
const FIX = JSON.parse(readFileSync(new URL("./fixtures.json", import.meta.url)));
const vol = (params, opts) => buildFrame(M, params, deco, {}, opts).part.volume();
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-3 * Math.max(1, b), `${what}: ${a} vs ${b}`);

test("struts: default card gets one strut at x = 0 adding 79.872 mm³, one closed body", () => {
  assert.deepEqual(strutXs(derive({}, deco)), [0]);
  near(vol({ STRUTS: true }) - vol({}), 0.8 * 1.2 * (83.5 - 0.8) + 2 * 0.5 * 0.4 * 1.2, "added volume");
  const part = buildFrame(M, { STRUTS: true }, deco).part;
  assert.equal(part.decompose().length, 1); assert.ok(closedSolid(part).ok);
});

test("struts: 4×6 gets two struts at ±16.1 adding 282.432 mm³", () => {
  const P = { CARD_W: 101.6, CARD_H: 152.4, CARD_T: 0.25, MAG_N: 6 };
  const xs = strutXs(derive(P, deco));
  assert.equal(xs.length, 2); near(xs[1], 96.6 / 6, "x"); near(xs[0], -96.6 / 6, "-x");
  near(vol({ ...P, STRUTS: true }) - vol(P), 2 * (0.8 * 1.2 * (147.4 - 0.8) + 2 * 0.5 * 0.4 * 1.2), "added volume");
});

test("struts in a test piece: stand on the bed, one closed body", () => {
  const part = buildFrame(M, { CARD_W: 102, STRUTS: true }, deco, {}, { coupon: true }).part;
  assert.equal(part.decompose().length, 1); assert.ok(closedSolid(part).ok);
  assert.ok(Math.abs(part.boundingBox().min[2]) < 1e-9, "on the bed");
});

test("2.0 mm lip: frame 0.8 mm deeper, everything else the same", () => {
  const a = buildFrame(M, {}, deco).part.boundingBox(), b = buildFrame(M, { T_LIP: 2.0 }, deco).part.boundingBox();
  near(a.max[0] - a.min[0], FIX.card.bbox[0], "reference depth");
  near(b.max[0] - b.min[0], FIX.card.bbox[0] + 0.8, "depth +0.8");
  for (const i of [1, 2]) near(b.max[i] - b.min[i], a.max[i] - a.min[i], `axis ${i}`);
});
