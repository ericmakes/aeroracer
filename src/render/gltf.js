import { BufferAttribute } from "three";
import { GLTFLoader as BaseGLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

const vy = /* @__PURE__ */ new Set(["skinIndex"]);
function yy(i) {
  const e = (t) => {
    if (!t || t.array instanceof Float32Array || (t.isInterleavedBufferAttribute && false)) return t;
    const n = t.count,
      s = t.itemSize,
      a = new Float32Array(n * s);
    for (let r = 0; r < n; r++) for (let o = 0; o < s; o++) a[r * s + o] = t.getComponent(r, o);
    return new BufferAttribute(a, s, false);
  };
  for (const t of Object.keys(i.attributes)) vy.has(t) || i.setAttribute(t, e(i.attributes[t]));
  for (const t of Object.keys(i.morphAttributes || {})) i.morphAttributes[t] = i.morphAttributes[t].map(e);
}
export class GLTFLoader extends BaseGLTFLoader {
  constructor(e) {
    (super(e), this.setMeshoptDecoder(MeshoptDecoder));
  }
  parse(e, t, n, s) {
    super.parse(
      e,
      t,
      (a) => {
        const r = /* @__PURE__ */ new Set();
        (a.scene.traverse((o) => {
          o.geometry && !r.has(o.geometry) && (r.add(o.geometry), yy(o.geometry));
        }),
          n(a));
      },
      s,
    );
  }
}
