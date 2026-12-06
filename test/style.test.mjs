// Settings with no reference model: border width, motif scale, fan counts, corner motif.
import { test } from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import Module from "manifold-3d";
import { buildFrame, validate, derive } from "../src/core.js";
import { closedSolid, to3MF } from "../src/export.js";
import { byId } from "../src/styles/index.js";

const M = await Module(); M.setup();
const deco = byId("art-deco");

test("fan count follows side length", () => {
  const card = deco.resolve(derive({}, deco), {});
  assert.ok(Math.abs(card.s - 1) < 1e-9);
  assert.deepEqual([card.nLong, card.nShort], [1, 1]);
  const strip = deco.resolve(derive({ CARD_W: 50.8, CARD_H: 152.4 }, deco), {});
  assert.equal(strip.nLong, 3);
  const photo = deco.resolve(derive({ CARD_W: 101.6, CARD_H: 152.4 }, deco), {});
  assert.deepEqual([photo.nLong, photo.nShort], [3, 2]);
});

test("motif scale follows the border; count shrinks as motifs grow", () => {
  const r = deco.resolve(derive({ BORDER: 18 }, deco), {});
  assert.ok(Math.abs(r.s - 18 / 10.7) < 1e-9);
  const r2 = deco.resolve(derive({ CARD_W: 50.8, CARD_H: 152.4, BORDER: 18 }, deco), {});
  assert.equal(r2.nLong, 2, "photo strip at an 18 mm border: two fans per long side");
});

test("corner diamond fits the field untrimmed at every border (no bite from the window corner)", () => {
  const { CrossSection: CS } = M;
  for (const card of [{}, { CARD_W: 50.8, CARD_H: 152.4 }, { CARD_W: 101.6, CARD_H: 152.4 }])
    for (let B = 10.7; B <= 25; B += 0.5) {
      const g = derive({ ...card, BORDER: B }, deco), s = deco.resolve(g, {}).s, d = deco.cornerDiamond(g, s);
      const rect = (x0, y0, x1, y1) => CS.ofPolygons([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]);
      const O = deco.outline(M, g, {}), W = rect(-g.WIN_X, -g.WIN_Z, g.WIN_X, g.WIN_Z);
      const field = O.offset(-3.6, "Miter", 5).subtract(W.offset(3.7, "Miter", 5));
      const dia = rect(d.cx - d.k, d.cy - d.k, d.cx + d.k, d.cy + d.k).translate([-d.cx, -d.cy]).rotate(45).translate([d.cx, d.cy]);
      assert.ok(dia.subtract(field).area() < 1e-6, `border ${B}: diamond leaves the field`);
      assert.ok(d.k > 0, `border ${B}: no room for a diamond`);
    }
});

test("nested corner turns solid when its centre would be under 2.5 mm", () => {
  const centre = B => { const g = derive({ BORDER: B }, deco), d = deco.cornerDiamond(g, deco.resolve(g, {}).s); return 2 * Math.SQRT2 * d.kIn; };
  assert.ok(centre(10.7) < 2.5 && centre(12.5) >= 2.5, "cutover sits near 12 mm, as the option label says");
  const nested = buildFrame(M, {}, deco, { corner: "nested" }).part.volume();
  const solid = buildFrame(M, {}, deco, { corner: "diamond" }).part.volume();
  assert.ok(Math.abs(nested - solid) < 1e-6, "default border: nested and solid build the same part");
});

test("border below the minimum is raised, with a warning", () => {
  const v = validate({ BORDER: 5 }, deco, {}, M);
  assert.equal(v.g.SIDE, v.g.sideMin);
  assert.ok(v.warn.some(w => w.startsWith("Border raised")));
});

test("too many fans is refused", () => {
  const v = validate({}, deco, { fansLong: 6 }, M);
  assert.ok(v.err.some(e => e.includes("Too many fans")));
});

const cases = {
  wide_border: [{ BORDER: 18 }, {}],
  strip_wide: [{ CARD_W: 50.8, CARD_H: 152.4, CARD_T: 0.25, MAG_N: 6, BORDER: 16 }, {}],
  photo_4x6: [{ CARD_W: 101.6, CARD_H: 152.4, CARD_T: 0.25, MAG_N: 6 }, {}],
  plain: [{}, { fansLong: 0, fansShort: 0, corner: "none" }],
  diamond_only: [{ BORDER: 14 }, { corner: "diamond", fansLong: 2 }],   // 2 x 30 mm fans on an 83.5 mm side
};
for (const [name, [params, sp]] of Object.entries(cases)) {
  test(`${name}: builds a closed solid the card fits`, () => {
    const v = validate(params, deco, sp, M);
    assert.deepEqual(v.err, []);
    const { part, g } = buildFrame(M, params, deco, sp);
    assert.equal(part.status(), "NoError");
    assert.equal(part.decompose().length, 1);
    assert.ok(closedSolid(part).ok);
    const { p, T_CAV, FLOOR_Z, OUT_Z } = g;
    const card = M.Manifold.cube([p.CARD_T, p.CARD_W, p.CARD_H], true)
      .translate([-(p.T_LIP + T_CAV / 2), 0, FLOOR_Z + p.CARD_H / 2 + OUT_Z]);
    assert.ok(part.intersect(card).volume() < 1e-6);
    writeFileSync(`/tmp/style_${name}.3mf`, to3MF(part, name));   // for the printability tooling
  });
}

// ---- Styles beyond art deco (TASKS.md T10-T13). Each: closed single body the card fits, at four
// sizes and every setting value; relief areas checked against the card's hand-computed values.
const SIZES = {
  card: {},
  strip: { CARD_W: 50.8, CARD_H: 152.4, CARD_T: 0.25, MAG_N: 6 },
  photo_4x6: { CARD_W: 101.6, CARD_H: 152.4, CARD_T: 0.25, MAG_N: 6 },
  border_18: { BORDER: 18 },
};
function buildsAndFits(style, params, sp) {
  const v = validate(params, style, sp, M);
  assert.deepEqual(v.err, []);
  const { part, g } = buildFrame(M, params, style, sp);
  assert.equal(part.status(), "NoError");
  assert.equal(part.decompose().length, 1, "one body");
  assert.ok(closedSolid(part).ok, "closed solid");
  const { p, T_CAV, FLOOR_Z, OUT_Z } = g;
  const card = M.Manifold.cube([p.CARD_T, p.CARD_W, p.CARD_H], true)
    .translate([-(p.T_LIP + T_CAV / 2), 0, FLOOR_Z + p.CARD_H / 2 + OUT_Z]);
  assert.ok(part.intersect(card).volume() < 1e-6, "card fits");
  return part;
}
const near = (a, b, what) => assert.ok(Math.abs(a - b) <= 0.005 * b, `${what}: ${a.toFixed(2)} vs ${b} (0.5 %)`);
/** Area of all relief at one height, for the default card. */
const reliefArea = (style, sp, height) => {
  const g = derive({}, style), O = style.outline(M, g, sp);
  return style.relief(M, g, sp, O).filter(r => r.height === height).reduce((a, r) => a + r.shape.area(), 0);
};

const brut = byId("brutalist");
test("brutalist: relief areas match the card (ring 813, blocks 256 mm²)", () => {
  near(reliefArea(brut, { blocks: "off" }, 1.8), 813, "ring");
  near(reliefArea(brut, {}, 1.8), 813 + 256, "ring + blocks");
});
for (const [name, params] of Object.entries(SIZES))
  test(`brutalist ${name}: builds a closed solid the card fits`, () => { buildsAndFits(brut, params, {}); });
for (const sp of [{ step: 2 }, { step: 5 }, { blocks: "off" }, { step: "auto" }])
  test(`brutalist ${JSON.stringify(sp)}: builds`, () => { buildsAndFits(brut, {}, sp); });
test("brutalist: step out of range is refused", () => {
  assert.ok(validate({}, brut, { step: 7 }, M).err.some(e => e.startsWith("Step width")));
});

const mid = byId("mid-century");
test("mid-century: window line 217.44 mm²; four stars are twice two; outline convex with a flat bed", () => {
  near(reliefArea(mid, { stars: "none" }, 1.2), 217.44, "window line");
  const two = reliefArea(mid, { stars: "two" }, 1.8), four = reliefArea(mid, { stars: "four" }, 1.8);
  assert.ok(two > 15 * 2 && two < 16.8 * 2, `two stars ${two.toFixed(2)} mm² (16.8 each before tip trim)`);
  near(four, 2 * two, "four vs two stars");
  const g = derive({}, mid), O = mid.outline(M, g, {});
  assert.ok(Math.abs(M.CrossSection.hull([O]).area() - O.area()) < 1e-6 * O.area(), "convex");
  const bed = O.intersect(M.CrossSection.ofPolygons([[[-99, -g.OUT_Z - 1], [99, -g.OUT_Z - 1], [99, -g.OUT_Z + 0.01], [-99, -g.OUT_Z + 0.01]]]));
  const R = 0.75 * g.SIDE;
  near(bed.bounds().max[0] - bed.bounds().min[0], 2 * g.OUT_X - R, "flat bed edge (width minus two 45° cuts)");
});
for (const [name, params] of Object.entries(SIZES))
  test(`mid-century ${name}: builds a closed solid the card fits`, () => { buildsAndFits(mid, params, {}); });
for (const stars of ["four", "none"])
  test(`mid-century stars=${stars}: builds`, () => { buildsAndFits(mid, {}, { stars }); });

const shk = byId("shaker");
test("shaker: window bead 272.6 mm², edge bead ~347.3 mm², both = sum", () => {
  const win = reliefArea(shk, { beads: "window" }, 1.2), edge = reliefArea(shk, { beads: "edge" }, 1.2);
  near(win, 272.6, "window bead");
  near(edge, 347.3, "edge bead (1 mm strip on the 2.3 mm mid-line, less the corner cuts)");
  near(reliefArea(shk, {}, 1.2), win + edge, "both");
});
for (const [name, params] of Object.entries(SIZES))
  test(`shaker ${name}: builds a closed solid the card fits`, () => { buildsAndFits(shk, params, {}); });
for (const beads of ["window", "edge"])
  test(`shaker beads=${beads}: builds`, () => { buildsAndFits(shk, {}, { beads }); });

const flu = byId("fluted");
test("fluted: 16 ribs on top/bottom, 29 on each side, 1188 mm² at pitch 3", () => {
  const g = derive({}, flu);
  assert.equal(flu.centres(2 * (g.WIN_X + 1), 3).length, 16);
  assert.equal(flu.centres(2 * (g.WIN_Z + 1), 3).length, 29);
  near(reliefArea(flu, {}, 1.2), 1188, "ribs");
  for (const p of [2, 2.5, 4, 6]) {
    const c = flu.centres(48, p);
    assert.ok(c[0] - 0.6 >= -24 - 1e-9 && c.at(-1) + 0.6 <= 24 + 1e-9, `pitch ${p}: ribs stay inside the band`);
    assert.ok(Math.abs(c[0] + c.at(-1)) < 1e-9, `pitch ${p}: centred`);
  }
});
for (const [name, params] of Object.entries(SIZES))
  test(`fluted ${name}: builds a closed solid the card fits`, () => { buildsAndFits(flu, params, {}); });
for (const pitch of [2, 6, "auto"])
  test(`fluted pitch=${pitch}: builds`, () => { buildsAndFits(flu, {}, { pitch }); });
test("fluted: pitch out of range is refused", () => {
  assert.ok(validate({}, flu, { pitch: 7 }, M).err.some(e => e.startsWith("Rib pitch")));
});

const lau = byId("laurel");
test("laurel: stems 133.6, 36 leaves 337.1, dot 12.57 mm²; leaves stay 1 mm off the window and edge", () => {
  near(reliefArea(lau, {}, 1.2), 133.6, "stems");
  near(reliefArea(lau, { dot: "off" }, 1.8), 36 * Math.PI * 3 * 1 * (32 / (2 * Math.PI)) * Math.sin(2 * Math.PI / 32), "36 leaves");
  near(reliefArea(lau, {}, 1.8) - reliefArea(lau, { dot: "off" }, 1.8), 4 * Math.PI, "dot");
  const g = derive({}, lau), r = lau.resolve(g, {});
  assert.equal(r.ys.length, 9, "9 pairs per side");
  const L = lau.relief(M, g, { dot: "off" }).find(x => x.height === 1.8).shape, b = L.bounds();
  const { CrossSection: CS } = M, W1 = CS.ofPolygons([[[-g.WIN_X - 1, -g.WIN_Z - 1], [g.WIN_X + 1, -g.WIN_Z - 1], [g.WIN_X + 1, g.WIN_Z + 1], [-g.WIN_X - 1, g.WIN_Z + 1]]]);
  assert.ok(L.intersect(W1).area() < 1e-9, "1 mm clear of the window");
  assert.ok(L.subtract(lau.outline(M, g, {}).offset(-1, "Miter", 5)).area() < 1e-9, "1 mm inside the outline");
});
for (const [name, params] of Object.entries(SIZES))
  test(`laurel ${name}: builds a closed solid the card fits`, () => { buildsAndFits(lau, params, {}); });
for (const sp of [{ pitch: 7 }, { pitch: 14 }, { dot: "off" }])
  test(`laurel ${JSON.stringify(sp)}: builds`, () => { buildsAndFits(lau, {}, sp); });
