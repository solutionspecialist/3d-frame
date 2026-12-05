// Preset sizes (T8): every preset validates (warnings allowed, no errors).
import { test } from "node:test";
import assert from "node:assert/strict";
import Module from "manifold-3d";
import { validate, PROVEN_BRIDGE } from "../src/core.js";
import { byId } from "../src/styles/index.js";
import { PRESETS } from "../src/presets.js";

const M = await Module(); M.setup();
const deco = byId("art-deco");

// Window top bridge = CARD_W - 2 × 2.5 mm lip. Predicted before running (mm):
const BRIDGE = { card: 46.0, strip: 45.8, "instax-mini": 49.0, "instax-square": 67.0, "instax-wide": 81.0, polaroid: 83.0, "photo-4x6": 96.6 };

for (const pr of PRESETS)
  test(`preset ${pr.id}: validates; bridge ${BRIDGE[pr.id]} mm, warned past ${PROVEN_BRIDGE} mm`, () => {
    const { id, name, size, thickness, turned, ...params } = pr;
    const v = validate(params, deco, {}, M);
    assert.deepEqual(v.err, []);
    assert.ok(Math.abs(2 * v.g.WIN_X - BRIDGE[id]) < 1e-9, `bridge ${2 * v.g.WIN_X}`);
    assert.equal(v.warn.some(w => w.startsWith("Window top is a")), BRIDGE[id] > PROVEN_BRIDGE);
  });

test("presets: ids unique, every size labelled", () => {
  assert.equal(new Set(PRESETS.map(p => p.id)).size, PRESETS.length);
  for (const p of PRESETS) assert.ok(["measured", "published", "standard"].includes(p.size) && ["measured", "assumed"].includes(p.thickness), p.id);
});
