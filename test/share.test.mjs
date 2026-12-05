// Settings link: encode/decode (T6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS } from "../src/core.js";
import { encode, decode, SHARE_KEYS } from "../src/share.js";
import { byId } from "../src/styles/index.js";

const deco = byId("art-deco");
const defaultState = () => ({
  params: Object.fromEntries(SHARE_KEYS.map(k => [k, DEFAULTS[k]])),
  style: "art-deco",
  styleParams: Object.fromEntries(deco.params.map(p => [p.key, p.default])),
  coupon: false,
});

test("share: default state round-trips and reads plainly", () => {
  const s = defaultState(), link = encode(s);
  assert.ok(link.startsWith("v=1&style=art-deco&CARD_W=51&CARD_H=88.5"), link);
  assert.deepEqual(decode(link), s);
  assert.deepEqual(decode("#" + link), s, "leading # accepted");
});

test("share: changed state round-trips", () => {
  const s = defaultState();
  Object.assign(s.params, { CARD_W: 54, CARD_H: 86, CARD_T: 0.8, BORDER: 14.5, MAG_N: 6, FIN: false });
  Object.assign(s.styleParams, { scale: 1.5, fansLong: 2, corner: "diamond" });
  s.coupon = true;
  assert.deepEqual(decode(encode(s)), s);
});

test("share: garbage, empty, other versions and non-strings give null without throwing", () => {
  for (const t of ["", "#", "hello", "%%%zz=%", "#v=2&CARD_W=54", "CARD_W=54", undefined, null, 42, {}])
    assert.equal(decode(t), null, JSON.stringify(t));
});

test("share: unknown keys and unparseable values are ignored; unknown style -> default", () => {
  const s = decode("#v=1&style=gothic&CARD_W=54&FOO=3&CARD_H=abc&CARD_T=&FIN=maybe&BORDER=auto&s.corner=spiral&s.scale=auto&s.bogus=1&WALL=0.4");
  assert.deepEqual(s, { params: { CARD_W: 54, BORDER: "auto" }, style: "art-deco", styleParams: { scale: "auto" }, coupon: false });
});
