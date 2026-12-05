// Laurel: leaf pairs up both long sides on a stem, a dot at the top centre. The mid-century outline
// (soft top corners, 45° bed corners). Spec: TASKS.md T16. Leaves point up: hung landscape they point sideways.
import { helpers } from "../geom.js";
import midCentury from "./midCentury.js";

const STEM = 0.8, LEAF_L = 6.0, LEAF_W = 2.0, ANGLE = 35, TIP_GAP = 0.5, DOT_R = 2.0, PTS = 32;

export default {
  id: "laurel",
  name: "Laurel",
  minBorder: 0,
  params: [
    { key: "pitch", label: "Leaf spacing (mm)", type: "number", default: 9, min: 7, max: 14, step: 0.5 },
    { key: "dot", label: "Top dot", type: "select", default: "on", options: [["on", "On"], ["off", "Off"]] },
  ],

  resolve(g, sp) {
    const pitch = sp.pitch == null || sp.pitch === "" || sp.pitch === "auto" ? 9 : Number(sp.pitch);   // empty box = default
    const xs = (g.WIN_X + g.OUT_X) / 2;                              // stem: middle of the side band
    const rise = (TIP_GAP + LEAF_L) * Math.cos(ANGLE * Math.PI / 180); // how far a leaf reaches up from its base
    const n = Math.max(0, Math.floor((2 * g.WIN_Z - rise) / pitch) + 1);
    const span = (n - 1) * pitch, y0 = -g.WIN_Z + (2 * g.WIN_Z - rise - span) / 2;
    return { pitch, dot: sp.dot || "on", xs, ys: Array.from({ length: n }, (_, i) => y0 + i * pitch) };
  },

  validate(g, sp) {
    const { pitch } = this.resolve(g, sp);
    return pitch >= 7 && pitch <= 14 ? [] : ["Leaf spacing must be 7 to 14 mm."];
  },

  outline(M, g, sp) { return midCentury.outline(M, g, {}); },

  /** One leaf: an ellipse LEAF_L × LEAF_W whose base tip sits TIP_GAP from the stem axis at (x, y), pointing up and to side s (±1). */
  leaf(M, x, y, s) {
    const a = LEAF_L / 2, b = LEAF_W / 2, t = ANGLE * Math.PI / 180;
    const ux = s * Math.sin(t), uy = Math.cos(t), cx = x + (TIP_GAP + a) * ux, cy = y + (TIP_GAP + a) * uy;
    const pts = [];
    for (let i = 0; i < PTS; i++) {
      const p = 2 * Math.PI * i / PTS, ex = a * Math.cos(p), ey = b * Math.sin(p);   // along / across the leaf
      pts.push([cx + ex * ux - ey * uy * s, cy + ex * uy + ey * ux * s]);
    }
    return helpers(M).poly(pts);
  },

  relief(M, g, sp) {
    const { CS, rect, circle } = helpers(M), { dot, xs, ys } = this.resolve(g, sp);
    const stems = CS.union([rect(-xs - STEM / 2, -g.WIN_Z, -xs + STEM / 2, g.WIN_Z), rect(xs - STEM / 2, -g.WIN_Z, xs + STEM / 2, g.WIN_Z)]);
    const leaves = [];
    for (const side of [-1, 1]) for (const y of ys) leaves.push(this.leaf(M, side * xs, y, -1), this.leaf(M, side * xs, y, 1));
    const top = [CS.union(leaves)];
    if (dot === "on") top.push(circle(DOT_R, 0, (g.WIN_Z + g.OUT_Z) / 2));
    return [{ shape: stems, height: 1.2 }, { shape: CS.union(top), height: 1.8 }];
  },
};
