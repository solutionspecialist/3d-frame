// Builds frames off the main thread so the page stays responsive (T4).
// Messages in:  { type: "build", id, req }          req = runBuild's { params, styleId, styleParams, coupon }
//               { type: "export", id, build, format: "3mf" | "stl", name }
// Messages out: { type: "ready" } | { type: "fail", reason }
//               { type: "built", id, err, warn, size, closed, mesh, ms }   mesh buffers are transferred
//               { type: "bytes", id, bytes }   bytes = null if `build` is not the part kept here
// The worker keeps the part of the last successful build and makes 3MF/STL bytes only on request.
import Module from "./vendor/manifold.js";
import { runBuild } from "./src/build.js";
import { to3MF, toSTL } from "./src/export.js";

let M = null, last = null;   // last = { id, part }
const ready = Module().then(m => { m.setup(); M = m; postMessage({ type: "ready" }); },
  e => postMessage({ type: "fail", reason: String(e && e.message || e) }));

onmessage = async ({ data: m }) => {
  await ready;
  if (!M) return;
  if (m.type === "build") {
    const t0 = performance.now();
    let r;
    try { r = runBuild(M, m.req); }
    catch (e) {
      postMessage({ type: "built", id: m.id, err: [`Build failed: ${e && e.message || e}`], warn: [], size: null, closed: null, mesh: null, ms: 0 });
      return;
    }
    if (r.part) { if (last) last.part.delete(); last = { id: m.id, part: r.part }; }
    const { part, ...out } = r;
    postMessage({ type: "built", id: m.id, ...out, ms: performance.now() - t0 },
      r.mesh ? [r.mesh.verts.buffer, r.mesh.tris.buffer] : []);
  } else if (m.type === "export") {
    if (!last || last.id !== m.build) { postMessage({ type: "bytes", id: m.id, bytes: null }); return; }
    const bytes = m.format === "3mf" ? to3MF(last.part, m.name) : toSTL(last.part, m.name);
    postMessage({ type: "bytes", id: m.id, bytes }, [bytes.buffer]);
  }
};
