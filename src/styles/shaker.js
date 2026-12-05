// Shaker: plain near-square outline, a bead round the window and one inside the edge. Nothing else.
// Spec: TASKS.md T12.
import { helpers } from "../geom.js";

const CUT = 1.5;   // 45° corner cuts

export default {
  id: "shaker",
  name: "Shaker",
  minBorder: 0,
  params: [
    { key: "beads", label: "Beads", type: "select", default: "both",
      options: [["both", "Window and edge"], ["window", "Window only"], ["edge", "Edge only"]] },
  ],

  resolve(g, sp) { return { beads: sp.beads || "both" }; },
  validate() { return []; },

  outline(M, g) {
    const { poly } = helpers(M), X = g.OUT_X, Y = g.OUT_Z, c = CUT;
    return poly([[-X + c, -Y], [X - c, -Y], [X, -Y + c], [X, Y - c], [X - c, Y], [-X + c, Y], [-X, Y - c], [-X, -Y + c]]);
  },

  relief(M, g, sp, O) {
    const { CS, rect, off } = helpers(M), { beads } = this.resolve(g, sp);
    const W = rect(-g.WIN_X, -g.WIN_Z, g.WIN_X, g.WIN_Z), parts = [];
    if (beads !== "edge") parts.push(off(W, 2.2).subtract(off(W, 1.2)));
    if (beads !== "window") parts.push(off(O, -1.8).subtract(off(O, -2.8)));
    return [{ shape: CS.union(parts), height: 1.2 }];
  },
};
