// Fluted: square outline, ribs square to every edge, like fluted glass; corner squares stay flat.
// Spec: TASKS.md T13. Ribs on the left/right bands lie flat when printed upright, so the core's 45°
// rule turns their undersides into ramps (a sawtooth profile); top/bottom ribs stay square.
import { helpers } from "../geom.js";

const RIB = 1.2, H = 1.2, IN = 1.0, EDGE = 1.5;

export default {
  id: "fluted",
  name: "Fluted",
  minBorder: 0,
  params: [
    { key: "pitch", label: "Rib pitch (mm)", type: "number", default: 3.0, min: 2, max: 6, step: 0.5 },
  ],

  resolve(g, sp) {
    const pitch = sp.pitch == null || sp.pitch === "" || sp.pitch === "auto" ? 3.0 : Number(sp.pitch);   // empty box = default
    return { pitch };
  },

  validate(g, sp) {
    const { pitch } = this.resolve(g, sp);
    return pitch >= 2 && pitch <= 6 ? [] : ["Rib pitch must be 2 to 6 mm."];
  },

  outline(M, g) {
    return helpers(M).rect(-g.OUT_X, -g.OUT_Z, g.OUT_X, g.OUT_Z);
  },

  /** Rib centres along a band of length L centred on 0: n = floor((L + gap) / pitch), centred. */
  centres(L, pitch) {
    const gap = pitch - RIB, n = Math.floor((L + gap) / pitch), span = n * pitch - gap;
    return Array.from({ length: n }, (_, i) => -span / 2 + RIB / 2 + i * pitch);
  },

  relief(M, g, sp) {
    const { CS, rect } = helpers(M), { pitch } = this.resolve(g, sp);
    const ax = g.WIN_X + IN, ay = g.WIN_Z + IN, bx = g.OUT_X - EDGE, by = g.OUT_Z - EDGE, h = RIB / 2;
    const ribs = [];
    for (const x of this.centres(2 * ax, pitch)) ribs.push(rect(x - h, ay, x + h, by), rect(x - h, -by, x + h, -ay));
    for (const y of this.centres(2 * ay, pitch)) ribs.push(rect(ax, y - h, bx, y + h), rect(-bx, y - h, -ax, y + h));
    return [{ shape: CS.union(ribs), height: H }];
  },
};
