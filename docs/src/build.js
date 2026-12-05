// One build, start to finish, without the page: validate (with the engine), build, check, mesh.
// The Web Worker is a thin wrapper around this; tests call it directly in Node.
// Export bytes (3MF/STL) are NOT made here: the caller keeps `part` and encodes on request.
import { validate, buildFrame } from "./core.js";
import { closedSolid, meshArrays } from "./export.js";
import { byId } from "./styles/index.js";

/**
 * @param M  manifold-3d module, after setup()
 * @param {{params:object, styleId:string, styleParams?:object, coupon?:boolean}} req
 * @returns {{err:string[], warn:string[], size:number[]|null, closed:{edges:number,bad:number,ok:boolean}|null,
 *            mesh:{verts:Float32Array, tris:Uint32Array}|null, part:object|null}}
 *   size is the bounding box in the print frame [X depth, Y width, Z height], mm.
 *   part is the manifold; the caller owns it and must delete() it when done.
 */
export function runBuild(M, { params, styleId, styleParams = {}, coupon = false }) {
  const style = byId(styleId);
  const v = validate(params, style, styleParams, M);
  if (v.err.length) return { err: v.err, warn: v.warn, size: null, closed: null, mesh: null, part: null };
  const { part } = buildFrame(M, params, style, styleParams, { coupon });
  const bb = part.boundingBox(), size = [0, 1, 2].map(i => bb.max[i] - bb.min[i]);
  const closed = closedSolid(part);
  const { verts, tris } = meshArrays(part);
  const mesh = { verts: Float32Array.from(verts), tris: Uint32Array.from(tris) };
  return { err: [], warn: v.warn, size, closed, mesh, part };
}
