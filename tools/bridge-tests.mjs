// Bridge test pieces (T17): the top 20 mm of an art deco frame at four window spans × three strategies.
//   node tools/bridge-tests.mjs <out-dir>
// Span = card width − 2 × 2.5 mm lip. Prints upright like a frame; each file name says span and strategy.
import { mkdirSync, writeFileSync } from "node:fs";
import Module from "manifold-3d";
import { buildFrame, validate } from "../src/core.js";
import { to3MF, closedSolid } from "../src/export.js";
import { byId } from "../src/styles/index.js";

const out = process.argv[2] || "bridge-tests";
const SPANS = [46, 65, 83, 97];
const STRATEGIES = { plain: {}, "lip-2mm": { T_LIP: 2.0 }, struts: { STRUTS: true } };
const M = await Module(); M.setup();
const deco = byId("art-deco");
mkdirSync(out, { recursive: true });
for (const span of SPANS) for (const [name, extra] of Object.entries(STRATEGIES)) {
  const params = { CARD_W: span + 2 * 2.5, ...extra }, base = `bridge-${span}mm-${name}`;
  const v = validate(params, deco, {}, M);
  if (v.err.length) throw new Error(`${base}: ${v.err.join(" ")}`);
  const { part } = buildFrame(M, params, deco, {}, { coupon: true });
  if (!closedSolid(part).ok || part.decompose().length !== 1) throw new Error(`${base}: not one closed solid`);
  const bb = part.boundingBox(), size = [0, 1, 2].map(i => (bb.max[i] - bb.min[i]).toFixed(2));
  writeFileSync(`${out}/${base}.3mf`, to3MF(part, base));
  console.log(`${base}.3mf  ${size.join(" × ")} mm`);
}
