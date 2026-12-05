// runBuild: the page's build step as a pure function (T3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Module from "manifold-3d";
import { runBuild } from "../src/build.js";

const M = await Module(); M.setup();
const FIX = JSON.parse(readFileSync(new URL("./fixtures.json", import.meta.url)));

test("runBuild: default card builds, size matches the reference, closed solid", () => {
  const r = runBuild(M, { params: {}, styleId: "art-deco", styleParams: {} });
  assert.deepEqual(r.err, []);
  r.size.forEach((s, i) => assert.ok(Math.abs(s - FIX.card.bbox[i]) < 1e-3, `size[${i}] ${s} vs ${FIX.card.bbox[i]}`));
  assert.equal(r.closed.ok, true);
  assert.ok(r.mesh.verts instanceof Float32Array && r.mesh.tris instanceof Uint32Array);
  assert.ok(r.mesh.tris.length > 0 && r.mesh.tris.length % 3 === 0 && r.mesh.verts.length % 3 === 0);
  assert.ok(Math.max(...r.mesh.tris) < r.mesh.verts.length / 3, "every index points at a vertex");
  r.part.delete();
});

test("runBuild: invalid params (magnet count 3) give an error and no mesh", () => {
  const r = runBuild(M, { params: { MAG_N: 3 }, styleId: "art-deco" });
  assert.ok(r.err.includes("Magnet count must be 2, 4 or 6."), r.err.join(" | "));
  assert.equal(r.mesh, null);
  assert.equal(r.part, null);
});

test("runBuild: test piece matches the reference coupon size", () => {
  const r = runBuild(M, { params: {}, styleId: "art-deco", coupon: true });
  assert.deepEqual(r.err, []);
  r.size.forEach((s, i) => assert.ok(Math.abs(s - FIX.coupon.bbox[i]) < 1e-3, `size[${i}] ${s} vs ${FIX.coupon.bbox[i]}`));
  r.part.delete();
});
