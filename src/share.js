// Settings <-> link fragment (T6). Readable, every value, versioned:
//   v=1&style=art-deco&CARD_W=51&CARD_H=88.5&...&FIN=1&COUPON=0&s.scale=auto&s.corner=nested
// Every user setting is written, so a link keeps its meaning if a default changes later.
// decode never throws: garbage, an empty string or another version give null; unknown keys and
// values that don't parse are ignored; an unknown style becomes the default style.
import { byId } from "./styles/index.js";

export const VERSION = 1;
/** The settings a link may carry: the page's inputs. Internal constants (WALL, CH, ...) are not settable. */
export const SHARE_KEYS = ["CARD_W", "CARD_H", "CARD_T", "CLR", "OVERLAP", "BORDER", "MAG_DIA", "MAG_T", "MAG_N", "FIN", "FIN_D"];
const BOOL = new Set(["FIN"]), AUTO = new Set(["BORDER"]);

const num = s => (s.trim() === "" ? NaN : Number(s));

/** @param {{params:object, style:string|{id:string}, styleParams?:object, coupon?:boolean}} state */
export function encode({ params, style, styleParams = {}, coupon = false }) {
  const st = byId(typeof style === "string" ? style : style && style.id);
  const q = new URLSearchParams();
  q.set("v", String(VERSION));
  q.set("style", st.id);
  for (const k of SHARE_KEYS) if (k in params) q.set(k, BOOL.has(k) ? (params[k] ? "1" : "0") : String(params[k]));
  q.set("COUPON", coupon ? "1" : "0");
  for (const p of st.params) if (p.key in styleParams) q.set(`s.${p.key}`, String(styleParams[p.key]));
  return q.toString();
}

/** @returns {{params:object, style:string, styleParams:object, coupon:boolean} | null} */
export function decode(text) {
  if (typeof text !== "string") return null;
  let q;
  try { q = new URLSearchParams(text.replace(/^[#?]/, "")); } catch (e) { return null; }
  if (q.get("v") !== String(VERSION)) return null;
  const st = byId(q.get("style"));
  const params = {};
  for (const k of SHARE_KEYS) {
    const v = q.get(k);
    if (v == null) continue;
    if (BOOL.has(k)) { if (v === "1" || v === "0") params[k] = v === "1"; }
    else if (AUTO.has(k) && v === "auto") params[k] = "auto";
    else if (Number.isFinite(num(v))) params[k] = num(v);
  }
  const styleParams = {};
  for (const p of st.params) {
    const v = q.get(`s.${p.key}`);
    if (v == null) continue;
    if (p.type === "select") { if (p.options.some(([k]) => k === v)) styleParams[p.key] = v; }
    else if (v === "auto") styleParams[p.key] = "auto";
    else if (Number.isFinite(num(v))) styleParams[p.key] = num(v);
  }
  return { params, style: st.id, styleParams, coupon: q.get("COUPON") === "1" };
}
