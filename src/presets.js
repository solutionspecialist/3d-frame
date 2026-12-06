// Preset sizes (T8). Width × height as the frame is printed (portrait: the window's top edge is the
// bridge, so the shorter side goes across). Landscape formats are entered portrait; hang them turned 90°.
// size: "measured" (on a real print), "published" (maker's spec sheet) or "standard" (nominal inches).
// Thickness is only measured for the business card; the others are assumed until measured.
export const PRESETS = [
  { id: "card", name: "Business card", CARD_W: 51.0, CARD_H: 88.5, CARD_T: 0.45, size: "measured", thickness: "measured" },
  { id: "strip", name: "Photo strip 2×6", CARD_W: 50.8, CARD_H: 152.4, CARD_T: 0.25, size: "standard", thickness: "assumed" },
  { id: "instax-mini", name: "Instax mini", CARD_W: 54.0, CARD_H: 86.0, CARD_T: 1.2, size: "published", thickness: "assumed" },
  { id: "instax-square", name: "Instax square", CARD_W: 72.0, CARD_H: 86.0, CARD_T: 1.2, size: "published", thickness: "assumed" },
  { id: "instax-wide", name: "Instax wide", CARD_W: 86.0, CARD_H: 108.0, CARD_T: 1.2, size: "published", thickness: "assumed", turned: true },
  { id: "polaroid", name: "Polaroid 600 / i-Type", CARD_W: 88.0, CARD_H: 107.0, CARD_T: 1.5, size: "published", thickness: "assumed" },
  { id: "photo-4x6", name: "4×6 photo", CARD_W: 101.6, CARD_H: 152.4, CARD_T: 0.25, size: "standard", thickness: "assumed" },
];
export const presetById = id => PRESETS.find(p => p.id === id);
