// Mid-century: soft top corners, a thin line round the window, four-point stars in the corners.
// Spec: TASKS.md T11. The two bed corners are cut at 45°: a rounded bed corner would overhang.
import { helpers } from "../geom.js";

const LINE_IN = 1.2, LINE_OUT = 2.0;   // window line: 0.8 mm wide
const STAR_GAP = 0.8, EDGE = 1.5, CLIP = 1.0, WAIST = 0.28;

export default {
  id: "mid-century",
  name: "Mid-century",
  minBorder: 0,
  params: [
    { key: "stars", label: "Stars", type: "select", default: "two",
      options: [["two", "Two corners"], ["four", "Four corners"], ["none", "None"]] },
  ],

  resolve(g, sp) {
    const R = 0.75 * g.SIDE;
    const lo = LINE_OUT + STAR_GAP, side = (g.OUT_X - g.WIN_X) - EDGE - lo;   // star square
    return { R, cut: R / 2, stars: sp.stars || "two", arm: side / 2, cx: g.WIN_X + lo + side / 2, cy: g.WIN_Z + lo + side / 2 };
  },

  validate() { return []; },

  outline(M, g, sp) {
    const { CS, poly, circle } = helpers(M), { R, cut } = this.resolve(g, sp), X = g.OUT_X, Y = g.OUT_Z;
    const bottom = poly([[-X + cut, -Y], [X - cut, -Y], [X, -Y + cut], [-X, -Y + cut]]);
    return CS.hull([bottom, circle(R, -X + R, Y - R), circle(R, X - R, Y - R)]);
  },

  star(M, cx, cy, arm) {
    const w = WAIST * arm, pts = [];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, r = i % 2 ? w : arm;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return helpers(M).poly(pts);
  },

  relief(M, g, sp, O) {
    const { CS, rect, off, clean } = helpers(M);
    const { stars, arm, cx, cy } = this.resolve(g, sp);
    const W = rect(-g.WIN_X, -g.WIN_Z, g.WIN_X, g.WIN_Z);
    const out = [{ shape: off(W, LINE_OUT).subtract(off(W, LINE_IN)), height: 1.2 }];
    if (stars !== "none") {
      const at = [[-cx, cy], [cx, -cy]];                       // top-left, bottom-right
      if (stars === "four") at.push([cx, cy], [-cx, -cy]);
      const s = clean(CS.union(at.map(([x, y]) => this.star(M, x, y, arm))).intersect(off(O, -CLIP)));
      out.push({ shape: s, height: 1.8 });
    }
    return out;
  },
};
