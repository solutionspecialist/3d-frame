# Tasks

Bite-sized work for coding sessions. ROADMAP.md is the public outline; this file is the to-do list.
Rules for doing a task are in CLAUDE.md. Do them in order unless "Depends on" says otherwise.

Statuses: `ready` (a coding session can start), `needs decision` (owner decides first, in a planning
session), `manual` (the owner does it, not code), `done (PR #n)`.

---

## Next

### T1 · CI runs the tests on every PR
- Status: done (this PR)
- Files: `.github/workflows/test.yml`, `CLAUDE.md`, `TASKS.md`
- Done when: the PR shows a green "test" check; a PR that edits src/ without rebuilding docs/ shows red.

### T2 · Owner: require the check before merging
- Status: manual
- Do: GitHub → Settings → Branches → add a rule for `main`: require a pull request, require the
  status check "test" to pass.
- Done when: the merge button on a PR with a red check is blocked.

### M1 · Fridge test: magnet hold in portrait and landscape
- Status: manual
- Do: print the default business-card frame, hang it both ways for a day, bump it once.
- Record: holds / slides / falls, for each orientation. If it slides, a task to change magnet count or
  depth comes out of this; nothing is coded until then.

### T3 · Build logic as a pure function (first step toward the Web Worker)
- Status: done (PR #3)
- Depends on: T1
- Files (write): `src/build.js` (new), `test/build.test.mjs` (new)
- Files (read): `src/core.js`, `src/export.js`, `src/styles/index.js`, `web/index.html` (the `regenerate` function)
- Do: move what `regenerate()` does with the engine into
  `runBuild(M, { params, styleId, styleParams, coupon }) → { err, warn, size, closed, mesh, part }`,
  so the worker (T4) is a thin wrapper and the logic is testable in Node. Don't change the page yet.
- Decided: validation that needs the engine (convex outline, magnet pockets) runs inside `runBuild`;
  the page keeps calling `validate(..., null)` for instant readouts before a build.
- Decided (owner, 2026-12-05): exports on request. `runBuild` returns `part` and the mesh arrays for
  the preview; the worker keeps the last part and makes 3MF/STL bytes only when a download is clicked.
- Open decisions: none.
- Done when: new tests pass: default card → no errors, size matches the reference fixture; invalid
  params (magnet count 3) → error, no mesh; `closed.ok` true for the default. Existing 20 tests still pass.

### T4 · Run the build in a Web Worker
- Status: done (PR #4)
- Depends on: T3
- Files (write): `web/build-worker.js` (new), `web/index.html` (the generate and download sections only),
  `tools/build-site.mjs` (copy the worker into docs/), `docs/` (regenerated)
- Do: the worker loads the engine once, answers each build message with `runBuild`'s result.
  The page sends messages instead of building.
- Open decisions: none beyond T3's.
- Done when: `npm test` passes; `npm run site` puts `build-worker.js` in docs/.
- Not verifiable here (owner checks in a browser): the page stays responsive while typing during a
  4×6 build; readouts and 3D view match the old page for the default card; downloads still work on
  GitHub Pages and inside claude.ai.

### T5 · Drop stale builds
- Status: done (PR #5)
- Depends on: T4
- Files (write): `web/index.html` (generate section), `docs/` (regenerated)
- Do: number each build request; when a result arrives for a request that is no longer the newest,
  discard it (free its part) and show nothing. Show "Building…" until the newest result arrives.
- Done when: `npm test` passes.
- Not verifiable here: type quickly through several widths; the preview ends on the last value,
  never an earlier one.

### T6 · Encode settings in a link (pure functions)
- Status: done (PR #6)
- Depends on: T1
- Files (write): `src/share.js` (new), `test/share.test.mjs` (new)
- Do: `encode({ params, style, styleParams, coupon }) → string` and `decode(string) → state | null`.
- Decided (owner, 2026-12-05): readable, every value, with a version number (`v=1`).
- Open decisions: none.
- Done when: tests pass for a round trip of the default and of a changed state; garbage, an empty
  string or an unknown key → null or ignored (no throw); unknown style id → default style.

### T7 · Shareable link on the page
- Status: done (PR #7)
- Depends on: T6, T5 (both edit `web/index.html`)
- Files (write): `web/index.html` (`load`, the copy button), `docs/` (regenerated)
- Do: on load, settings from the link win over saved settings. "Copy parameters" becomes
  "Copy link" (the address with the encoded settings).
- Done when: `npm test` passes.
- Not verifiable here: open a copied link in a private window; it builds the same frame.

---

## v2: formats and styles

### T8 · Preset sizes (data only)
- Status: done (PR #14)
- Files (write): `src/presets.js` (new), `test/presets.test.mjs` (new)
- Do: list of `{ id, name, CARD_W, CARD_H, CARD_T }`; a test that every preset validates
  (warnings allowed, no errors).
- Decided (owner, 2026-12-05: "pick some default sizes to test presets"): sizes from the makers'
  spec sheets (Fujifilm instax mini 54×86, square 72×86, wide 86×108; Polaroid 600/i-Type 88×107)
  or nominal inches (2×6 strip, 4×6). Portrait entry, so the shorter side is the bridge; wide is
  hung turned 90°. Thickness is not published: instax 1.2 mm and Polaroid 1.5 mm are ASSUMED,
  photo paper 0.25 mm assumed; measure with calipers before trusting a fit. Each preset records
  `size` and `thickness` as measured / published / standard / assumed.
- 4×6 and every instant format ship now with the existing bridge warning (Claude's call; all but
  the card and the strip exceed the proven 46 mm: mini 49, square 67, wide 81, Polaroid 83, 4×6 96.6).
- Open decisions: none.

### T9 · Preset picker on the page
- Status: done (PR #15)
- Depends on: T8, T14
- Files (write): `web/index.html`, `docs/` (regenerated)
- Do (revised for direction B, 2026-12-05): one chip per preset above the preview, plus Custom;
  choosing one fills width, height and thickness. Editing a size field lights the matching chip,
  or Custom if none matches.
- Not verifiable here: each preset builds in the browser and shows the expected warnings.

### T10 · Brutalist style
- Status: done (PR #9)
- Depends on: the planning PR that wrote this card
- Files (write): `src/styles/brutalist.js` (new), `src/styles/index.js` (register), `test/style.test.mjs`
  (add cases), `docs/` (regenerated)
- Shared spec (owner, 2026-12-05): relief heights 1.2 or 1.8 mm only (validate's depth check
  assumes 1.8 max). Measurements below use `derive()` names; `B = OUT_X - WIN_X` is the border
  outside the window (13.5 mm on the default card). Numbers marked *proposed* are Claude's,
  approved in concept from a sketch; the owner may change any of them after seeing a print.
- Done when (each style): builds a closed single body the card fits, for the default card, the 2×6
  strip (6 magnets), 4×6 and an 18 mm border; every style setting value builds; the relief areas
  named under "Check" match within 0.5 %.
- Outline: plain rectangle ±OUT_X × ±OUT_Z, square corners.
- Relief, all 1.8 mm: a step ring around the window, `off(W, step) − W`, `step` default 3.0 mm
  (setting 2–5); a square block in each corner of the border, inset 1.5 mm from both outer edges,
  side `B − step − 1.0 − 1.5` (8.0 mm on the default card), so 1.0 mm of flat face separates it from
  the ring. *proposed*
- Settings: Step width (2–5 mm), Corner blocks (on / off).
- Check (default card): ring 52×89.5 − 46×83.5 = 813 mm², blocks 4 × 8² = 256 mm².

### T11 · Mid-century style
- Status: done (PR #10)
- Files (write): `src/styles/midCentury.js` (new), `src/styles/index.js`, `test/style.test.mjs`, `docs/`
- Shared spec (owner, 2026-12-05): relief heights 1.2 or 1.8 mm only (validate's depth check
  assumes 1.8 max). Measurements below use `derive()` names; `B = OUT_X - WIN_X` is the border
  outside the window (13.5 mm on the default card). Numbers marked *proposed* are Claude's,
  approved in concept from a sketch; the owner may change any of them after seeing a print.
- Done when (each style): builds a closed single body the card fits, for the default card, the 2×6
  strip (6 magnets), 4×6 and an 18 mm border; every style setting value builds; the relief areas
  named under "Check" match within 0.5 %.
- Outline: rectangle; top two corners rounded, radius `0.75 × SIDE` (8.0 mm default); the two bed
  corners cut at 45°, leg `radius / 2`, because a rounded bed corner overhangs. *proposed*
- Relief: a thin line round the window, `off(W, 2.0) − off(W, 1.2)` (0.8 mm wide), 1.2 mm; a four-point
  star in two diagonally opposite corner fields (top-left and bottom-right), 1.8 mm, centred in the
  square between the line (+0.8 mm gap) and 1.5 mm in from the outline, arm = half that square's
  side, waist 0.28 × arm. Everything clipped 1.0 mm inside the outline. *proposed*
- Settings: Stars (two corners / four corners / none).
- Check (default card): window line 50×87.5 − 48.4×85.9 = 217.44 mm².

### T12 · Shaker style
- Status: done (PR #11)
- Files (write): `src/styles/shaker.js` (new), `src/styles/index.js`, `test/style.test.mjs`, `docs/`
- Shared spec (owner, 2026-12-05): relief heights 1.2 or 1.8 mm only (validate's depth check
  assumes 1.8 max). Measurements below use `derive()` names; `B = OUT_X - WIN_X` is the border
  outside the window (13.5 mm on the default card). Numbers marked *proposed* are Claude's,
  approved in concept from a sketch; the owner may change any of them after seeing a print.
- Done when (each style): builds a closed single body the card fits, for the default card, the 2×6
  strip (6 magnets), 4×6 and an 18 mm border; every style setting value builds; the relief areas
  named under "Check" match within 0.5 %.
- Outline: rectangle with 1.5 mm 45° corner cuts.
- Relief, 1.2 mm: a bead round the window, `off(W, 2.2) − off(W, 1.2)` (1.0 mm); a bead inside the
  edge, `off(O, −1.8) − off(O, −2.8)` (1.0 mm). *proposed*
- Settings: Beads (both / window only / edge only).
- Check (default card, window only): 50.4×87.9 − 48.4×85.9 = 272.6 mm².

### T13 · Fluted style
- Status: done (PR #12)
- Files (write): `src/styles/fluted.js` (new), `src/styles/index.js`, `test/style.test.mjs`, `docs/`
- Shared spec (owner, 2026-12-05): relief heights 1.2 or 1.8 mm only (validate's depth check
  assumes 1.8 max). Measurements below use `derive()` names; `B = OUT_X - WIN_X` is the border
  outside the window (13.5 mm on the default card). Numbers marked *proposed* are Claude's,
  approved in concept from a sketch; the owner may change any of them after seeing a print.
- Done when (each style): builds a closed single body the card fits, for the default card, the 2×6
  strip (6 magnets), 4×6 and an 18 mm border; every style setting value builds; the relief areas
  named under "Check" match within 0.5 %.
- Outline: plain rectangle, square corners.
- Relief, 1.2 mm: ribs 1.2 mm wide, square to each edge, filling each side band between
  `off(W, 1.0)` and 1.5 mm inside the outline; the four corner squares stay flat. Rib count per band
  `floor((L + gap) / pitch)` with `gap = pitch − 1.2`, centred on the band. *proposed*
- Settings: Rib pitch (2.0–6.0 mm, default 3.0; the gap stays ≥ 0.8 mm).
- Check (default card, pitch 3): top band L = 48 mm → 16 ribs; side band L = 85.5 mm → 29 ribs;
  area 2 × (16 + 29) × 1.2 × 11.0 = 1188.0 mm² (band depth = B − 1.0 − 1.5 = 11.0 mm).

### T14 · Page redesign, direction B ("Fridge door")
- Status: done (PR #13)
- Depends on: T7 (the page logic it restyles)
- Files (write): `web/index.html`, `docs/` (regenerated)
- Decided (owner, 2026-12-05): direction B from the "Frame generator UI directions" canvas. Light
  enamel ground, cobalt accent, Bricolage Grotesque headings, Hanken Grotesk text; preset chips
  above the preview (Business card + Custom only until T8 has measurements); preview card with
  "On the door" (face-on) / "As printed" camera buttons; a settings card with 4 tabs: Size (card +
  a "Fit" group: clearance, lip, border), Magnets, Style, Print (fin, test piece, downloads), with
  Download 3MF and Copy link always visible under the tabs; the readouts become one plain sentence.
- Do: markup and CSS only, plus the minimum script to switch tabs, chips and the camera. Every
  input keeps its id so `read()`/`load()` and the worker code are unchanged.
- Open decisions: none.
- Not verifiable here: all of it (browser). Checklist in the PR.

### T15 · Print settings in the README and on the page
- Status: done (PR #16)
- Files (write): `README.md`, `web/index.html` (footer and the zip's README text only), `docs/`
- Do: replace "Brim on" with what the prints proved (Notion, 2026-11-23): PLA needs a 5 mm brim
  (0.1 mm gap); Z-hop 0.4 mm above 150 mm for tall frames; PETG held without a brim, brim untested.
- Open decisions: none.

### T16 · Laurel style (the "Organic" pick)
- Status: done (PR #17)
- Files (write): `src/styles/laurel.js` (new), `src/styles/index.js`, `test/style.test.mjs`, `docs/`
- Decided (owner, 2026-12-05): Laurel, from three leaf sketches (vine, corner sprigs, laurel); relief
  on a convex outline, so no core change. Numbers *proposed* by Claude:
- Outline: mid-century's (soft top corners, 45° bed corners).
- Relief: a 0.8 mm stem (1.2 mm) up the middle of each long border band, window height; leaf pairs
  6 × 2 mm ellipses, 35° off the stem, base 0.5 mm from it, spaced `pitch` (default 9, 7–14), 1.8 mm;
  a 4 mm dot centred in the top band (on/off).
- Check (default card): stems 133.6 mm², 36 leaves 337.1 mm² (32-point ellipses), dot 12.57 mm²;
  9 pairs per side; leaves ≥ 1 mm from the window and the outline.

### T17 · Bridge experiments: test pieces
- Status: done (PR #18)
- Files (write): `src/core.js` (STRUTS option, off by default), `tools/bridge-tests.mjs` (new),
  `test/bridge.test.mjs` (new), `docs/`
- Decided (owner, 2026-12-05): test thicker lip and snap-off struts; plain and slicer-painted
  supports need no code. Numbers *proposed* by Claude: struts 0.8 mm wide × lip depth, one per 35 mm
  of span, joined top and bottom by a 0.5 × 0.4 mm neck; thicker lip = `T_LIP` 2.0 mm.
- Matrix: art deco test piece (top 20 mm) at spans 46/65/83/97 × plain / lip 2 mm / struts.
- Check: default card + struts adds 79.872 mm³ (one strut); 4×6 adds 282.432 mm³ (two at ±16.1);
  lip 2 mm: 0.8 mm deeper, nothing else changes; reference values unchanged.
- Next (after printing): record results per span × strategy in clearances/design rules; decide
  whether a strategy becomes a frame option.

### T18 · Page tweaks after the redesign
- Status: done (PR #19)
- Files (write): `web/index.html`, `docs/`
- Decided (owner, 2026-12-06): build delay 600 → 300 ms (the worker keeps the page responsive);
  "Drag to turn" hint back, top-left; no note for assumed film thickness; the shared-link hash
  stays cleared after it is applied.
- Fix (no decision): the preview fits the frame above the camera buttons, so they no longer cover it
  on a phone.

---

## Needs definition (planning, not tasks yet)

- **Bridges for large photos.** Strategies listed and sketched 2026-12-05 (plain, struts, corbels,
  pointed top, thicker lip, slicer supports); test pieces for lip and struts in T17. Waiting on prints.
- **Organic style, wavy outline.** (Leaf relief is done: T16 Laurel.) A wavy outline needs a perimeter chamfer for non-convex outlines. This changes `core.js` and
  maybe the reference values: a core design task, not a style task.
  Owner chose leaf relief first (2026-12-05, T16); a wavy outline is not planned yet.
- Later items in ROADMAP.md (printer profiles, clearance test piece, non-magnetic mounting).
