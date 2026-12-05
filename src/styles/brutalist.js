// Brutalist: square outline, one heavy step round the window, a block in each corner. No ornament.
// Spec: TASKS.md T10. B = OUT_X - WIN_X, the border outside the window.
import { helpers } from "../geom.js";

const H = 1.8;            // relief height (validate's depth check allows 1.8 max)
const INSET = 1.5;        // block inset from the outer edges
const GAP = 1.0;          // flat face between the ring and a block

export default {
  id: "brutalist",
  name: "Brutalist",
  minBorder: 0,
  params: [
    { key: "step", label: "Step width (mm)", type: "number", default: 3.0, min: 2, max: 5, step: 0.5 },
    { key: "blocks", label: "Corner blocks", type: "select", default: "on", options: [["on", "On"], ["off", "Off"]] },
  ],

  resolve(g, sp) {
    const step = sp.step == null || sp.step === "" || sp.step === "auto" ? 3.0 : Number(sp.step);   // empty box = default
    const B = g.OUT_X - g.WIN_X;
    return { step, blocks: sp.blocks || "on", block: B - step - GAP - INSET };
  },

  validate(g, sp) {
    const r = this.resolve(g, sp), err = [];
    if (!(r.step >= 2 && r.step <= 5)) err.push("Step width must be 2 to 5 mm.");
    else if (r.blocks === "on" && r.block < 3) err.push("No room for corner blocks at this border: turn them off or widen the border.");
    return err;
  },

  outline(M, g) {
    return helpers(M).rect(-g.OUT_X, -g.OUT_Z, g.OUT_X, g.OUT_Z);
  },

  relief(M, g, sp) {
    const { CS, rect, off, mirror4 } = helpers(M);
    const { step, blocks, block } = this.resolve(g, sp);
    const W = rect(-g.WIN_X, -g.WIN_Z, g.WIN_X, g.WIN_Z);
    const parts = [off(W, step).subtract(W)];
    if (blocks === "on") {
      const x1 = g.OUT_X - INSET, y1 = g.OUT_Z - INSET;
      parts.push(mirror4(rect(x1 - block, y1 - block, x1, y1)));
    }
    return [{ shape: CS.union(parts), height: H }];
  },
};
