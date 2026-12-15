import {
  AddEquation,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CustomBlending,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Points,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
} from "three";
import boom from "../assets/boom.webp?url";
import boom2 from "../assets/boom2.webp?url";
import puff from "../assets/puff.webp?url";
import smoke from "../assets/smoke.webp?url";
import l_ from "../assets/flame.webp?url";

function c_() {
  const i = document.createElement("canvas");
  i.width = i.height = 64;
  const e = i.getContext("2d"),
    t = e.createRadialGradient(32, 32, 14, 32, 32, 30);
  return (
    t.addColorStop(0, "rgba(255,255,255,0.05)"),
    t.addColorStop(0.7, "rgba(235,250,255,0.35)"),
    t.addColorStop(0.9, "rgba(255,255,255,1)"),
    t.addColorStop(1, "rgba(255,255,255,0)"),
    (e.fillStyle = t),
    e.beginPath(),
    e.arc(32, 32, 31, 0, 6.3),
    e.fill(),
    (e.fillStyle = "rgba(255,255,255,0.95)"),
    e.beginPath(),
    e.ellipse(23, 21, 6, 4, -0.7, 0, 6.3),
    e.fill(),
    new CanvasTexture(i)
  );
}
export function spriteTex(soft) {
  const e = document.createElement("canvas");
  e.width = e.height = 64;
  const t = e.getContext("2d"),
    n = t.createRadialGradient(32, 32, 0, 32, 32, 32);
  return (
    soft
      ? (n.addColorStop(0, "rgba(255,255,255,0.9)"), n.addColorStop(0.5, "rgba(255,255,255,0.35)"), n.addColorStop(1, "rgba(255,255,255,0)"))
      : (n.addColorStop(0, "rgba(255,255,255,1)"), n.addColorStop(0.25, "rgba(255,255,255,0.7)"), n.addColorStop(1, "rgba(255,255,255,0)")),
    (t.fillStyle = n),
    t.fillRect(0, 0, 64, 64),
    new CanvasTexture(e)
  );
}
export class Pool {
  constructor(max, t, n = null) {
    ((this.max = max),
      (this.n = 0),
      (this.head = 0),
      (this.pos = new Float32Array(max * 3)),
      (this.vel = new Float32Array(max * 3)),
      (this.col = new Float32Array(max * 3)),
      (this.life = new Float32Array(max)),
      (this.span = new Float32Array(max)),
      (this.size = new Float32Array(max)),
      (this.grow = new Float32Array(max)),
      (this.grav = new Float32Array(max)),
      (this.aSize = new Float32Array(max)),
      (this.aAlpha = new Float32Array(max)));
    const s = new BufferGeometry();
    (s.setAttribute("position", new BufferAttribute(this.pos, 3)),
      s.setAttribute("color", new BufferAttribute(this.col, 3)),
      s.setAttribute("aSize", new BufferAttribute(this.aSize, 1)),
      s.setAttribute("aAlpha", new BufferAttribute(this.aAlpha, 1)));
    const a = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: t ? AdditiveBlending : NormalBlending,
      uniforms: {
        uTex: {
          value: n || spriteTex(!t),
        },
        uScale: {
          value: 600,
        },
      },
      vertexShader: `attribute float aSize, aAlpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uScale;
        void main(){ vC = color; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize * uScale / max(0.1, -mv.z); }`,
      fragmentShader: `uniform sampler2D uTex; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * ${t ? "t.a * vA" : "1.0"}, ${t ? "1.0" : "t.a * vA * 0.55"}); }`,
    });
    ((this.points = new Points(s, a)), (this.points.frustumCulled = false), (this.points.renderOrder = t ? 8 : 7));
  }
  emit(e, t, n, s, a, r, o, l, c, h, u, f = 0, d = 0) {
    const m = this.head;
    ((this.head = (this.head + 1) % this.max),
      (this.pos[m * 3] = e),
      (this.pos[m * 3 + 1] = t),
      (this.pos[m * 3 + 2] = n),
      (this.vel[m * 3] = s),
      (this.vel[m * 3 + 1] = a),
      (this.vel[m * 3 + 2] = r),
      (this.col[m * 3] = c),
      (this.col[m * 3 + 1] = h),
      (this.col[m * 3 + 2] = u),
      (this.life[m] = o),
      (this.span[m] = o),
      (this.size[m] = l),
      (this.grow[m] = f),
      (this.grav[m] = d));
  }
  update(e) {
    for (let n = 0; n < this.max; n++) {
      if (this.life[n] <= 0) {
        ((this.aAlpha[n] = 0), (this.aSize[n] = 0));
        continue;
      }
      ((this.life[n] -= e),
        (this.vel[n * 3 + 1] -= this.grav[n] * e),
        (this.pos[n * 3] += this.vel[n * 3] * e),
        (this.pos[n * 3 + 1] += this.vel[n * 3 + 1] * e),
        (this.pos[n * 3 + 2] += this.vel[n * 3 + 2] * e));
      const s = Math.max(0, this.life[n] / this.span[n]);
      ((this.aAlpha[n] = s), (this.aSize[n] = this.size[n] + this.grow[n] * (1 - s)));
    }
    const t = this.points.geometry.attributes;
    t.position.needsUpdate = t.color.needsUpdate = t.aSize.needsUpdate = t.aAlpha.needsUpdate = true;
  }
}
class u_ {
  constructor(max) {
    ((this.max = max),
      (this.head = 0),
      (this.pos = new Float32Array(max * 3)),
      (this.vel = new Float32Array(max * 3)),
      (this.tint = new Float32Array(max * 3)),
      (this.life = new Float32Array(max)),
      (this.span = new Float32Array(max)),
      (this.s0 = new Float32Array(max)),
      (this.s1 = new Float32Array(max)),
      (this.drag = new Float32Array(max)),
      (this.lift = new Float32Array(max)),
      (this.aSize = new Float32Array(max)),
      (this.aAge = new Float32Array(max).fill(1)),
      (this.aSeed = new Float32Array(max)),
      (this.aHeat = new Float32Array(max)));
    const t = new BufferGeometry();
    (t.setAttribute("position", new BufferAttribute(this.pos, 3)),
      t.setAttribute("aTint", new BufferAttribute(this.tint, 3)),
      t.setAttribute("aSize", new BufferAttribute(this.aSize, 1)),
      t.setAttribute("aAge", new BufferAttribute(this.aAge, 1)),
      t.setAttribute("aSeed", new BufferAttribute(this.aSeed, 1)),
      t.setAttribute("aHeat", new BufferAttribute(this.aHeat, 1)));
    const n = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      blendEquation: AddEquation,
      uniforms: {
        uScale: {
          value: 600,
        },
        uTime: {
          value: 0,
        },
        uSun: {
          value: new Vector3(0.4, 0.8, 0.45),
        },
        uAmb: {
          value: 1,
        },
      },
      vertexShader: `attribute float aSize, aAge, aSeed, aHeat; attribute vec3 aTint; varying float vAge, vSeed, vHeat, vNear; varying vec3 vTint; uniform float uScale;
        void main(){ vAge = aAge; vSeed = aSeed; vHeat = aHeat; vTint = aTint; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vNear = smoothstep(1.2, 8.0, -mv.z); gl_PointSize = min(900.0, aSize * uScale / max(0.1, -mv.z)); }`,
      fragmentShader: `varying float vAge, vSeed, vHeat, vNear; varying vec3 vTint; uniform float uTime, uAmb;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
        void main(){
          if (vAge >= 1.0) discard;
          vec2 uv = gl_PointCoord * 2.0 - 1.0; float r = length(uv); if (r > 1.0) discard;
          float ca = cos(vSeed * 6.28), sa = sin(vSeed * 6.28); vec2 q = vec2(uv.x * ca - uv.y * sa, uv.x * sa + uv.y * ca);          // every puff turned differently
          // two octaves of billow, the fine one rising faster: the surface boils
          float d1 = fbm(q * 1.6 + vSeed * 31.0 + vec2(0.0, vAge * 1.3)), d2 = fbm(q * 4.2 - vSeed * 17.0 + vec2(0.0, vAge * 2.6 + uTime * 0.25));
          float dens = d1 * 0.68 + d2 * 0.32;
          float body = 1.0 - smoothstep(0.18, 1.0, r + (0.5 - dens) * 0.9);                  // lumpy silhouette with a soft edge, not a disc
          float erode = smoothstep(vAge * 0.92 - 0.3, vAge * 0.92 + 0.34, dens);            // a soft dissolve: thinning, not punched holes            // holes open up as it ages
          float a = pow(body, 1.35) * erode * (1.0 - smoothstep(0.7, 1.0, vAge)) * smoothstep(0.0, 0.04, vAge + 0.02);
          if (a < 0.004) discard;
          // temperature: hottest in the dense core, gone by about 45% of the particle's life
          // soot is carried in the same gas: dark veins wrap the flame from the outside in as it cools
          float veins = smoothstep(0.36, 0.62, fbm(q * 2.6 + vSeed * 53.0 + vec2(0.0, vAge * 2.0)));
          float T = vHeat * pow(max(0.0, 1.0 - vAge * 1.9), 1.5) * (0.3 + dens * 1.15) * (1.0 - r * 0.7) * mix(1.0, 0.25 + 0.75 * veins, smoothstep(0.08, 0.5, vAge + r * 0.4));
          vec3 fire = vec3(0.0); fire = mix(fire, vec3(0.55, 0.05, 0.0), smoothstep(0.04, 0.22, T)); fire = mix(fire, vec3(1.9, 0.5, 0.05), smoothstep(0.22, 0.5, T)); fire = mix(fire, vec3(3.4, 1.7, 0.4), smoothstep(0.5, 0.82, T)); fire = mix(fire, vec3(4.4, 3.5, 1.9), smoothstep(0.9, 1.4, T));
          // smoke: lit from above, darker in the folds; soot while young and hot, the particle's own tint as it thins
          // light the billows: bright where the lumps face up and toward the sun, dark in the folds and underneath
          float up = -uv.y, dx = fbm((q + vec2(0.06, 0.0)) * 1.6 + vSeed * 31.0 + vec2(0.0, vAge * 1.3)) - d1, dy = fbm((q + vec2(0.0, 0.06)) * 1.6 + vSeed * 31.0 + vec2(0.0, vAge * 1.3)) - d1;
          float lit = clamp(0.5 + up * 0.45 - (dx * 0.7 + dy * 1.0) * 9.0 + (dens - 0.5) * 0.9, 0.12, 1.7);
          vec3 smoke = mix(vec3(0.035, 0.03, 0.028), vTint, vHeat > 0.01 ? smoothstep(0.0, 0.7, vAge) * 0.85 : 1.0) * lit * uAmb;      // only what has burned starts as soot
          float sa2 = a * mix(0.92, 0.6, vAge) * (1.0 - smoothstep(0.5, 1.2, T) * 0.7) * (vHeat > 0.01 ? 1.0 : 0.62);       // the hottest gas is nearly transparent
          gl_FragColor = vec4(smoke * sa2 + fire * a, sa2) * vNear;
        }`,
    });
    ((this.points = new Points(t, n)), (this.points.frustumCulled = false), (this.points.renderOrder = 9));
  }
  emit(e, t, n, s, a, r, o, l, c, h, u = 0.2, f = 0.2, d = 0.2, m = 2.2, b = 2.5) {
    const g = this.head;
    ((this.head = (this.head + 1) % this.max),
      (this.pos[g * 3] = e),
      (this.pos[g * 3 + 1] = t),
      (this.pos[g * 3 + 2] = n),
      (this.vel[g * 3] = s),
      (this.vel[g * 3 + 1] = a),
      (this.vel[g * 3 + 2] = r),
      (this.tint[g * 3] = u),
      (this.tint[g * 3 + 1] = f),
      (this.tint[g * 3 + 2] = d),
      (this.life[g] = o),
      (this.span[g] = o),
      (this.s0[g] = l),
      (this.s1[g] = c),
      (this.drag[g] = m),
      (this.lift[g] = b),
      (this.aSeed[g] = Math.random()),
      (this.aHeat[g] = h),
      (this.aAge[g] = 0));
  }
  update(e, t) {
    for (let s = 0; s < this.max; s++) {
      if (this.life[s] <= 0) {
        this.aAge[s] < 1 && ((this.aAge[s] = 1), (this.aSize[s] = 0));
        continue;
      }
      this.life[s] -= e;
      const a = Math.exp(-this.drag[s] * e);
      ((this.vel[s * 3] *= a),
        (this.vel[s * 3 + 2] *= a),
        (this.vel[s * 3 + 1] = this.vel[s * 3 + 1] * a + this.lift[s] * e),
        (this.pos[s * 3] += this.vel[s * 3] * e),
        (this.pos[s * 3 + 1] += this.vel[s * 3 + 1] * e),
        (this.pos[s * 3 + 2] += this.vel[s * 3 + 2] * e));
      const r = Math.min(1, 1 - this.life[s] / this.span[s]);
      ((this.aAge[s] = r), (this.aSize[s] = this.s0[s] + (this.s1[s] - this.s0[s]) * (1 - Math.exp(-4.5 * r)) + (this.s1[s] - this.s0[s]) * 0.25 * r));
    }
    const n = this.points.geometry.attributes;
    ((n.position.needsUpdate = n.aTint.needsUpdate = n.aSize.needsUpdate = n.aAge.needsUpdate = n.aSeed.needsUpdate = n.aHeat.needsUpdate = true),
      (this.points.material.uniforms.uTime.value = t));
  }
}
const rp = {
  boom,
  boom2,
  puff,
  smoke,
  flame: l_,
};
const rh = {};
const op = (i) => {
  if (!rh[i]) {
    const e = new TextureLoader().load(rp[i]);
    ((e.flipY = false), (e.colorSpace = SRGBColorSpace), (e.generateMipmaps = false), (e.minFilter = e.magFilter = LinearFilter), (rh[i] = e));
  }
  return rh[i];
};
export function f_() {
  return Promise.all(
    Object.keys(rp).map(
      (i) =>
        new Promise((e) => {
          const t = op(i),
            n = () => (t.image && t.image.width ? e() : setTimeout(n, 30));
          (n(), setTimeout(e, 8e3));
        }),
    ),
  );
}
class Dr {
  constructor(max, t, n, s, { loop = 0, glow = 0, order = 10, thin = 1, opacity = 1, fade = 0.82, detail = 0 } = {}) {
    ((this.max = max),
      (this.head = 0),
      (this.loop = loop),
      (this.pos = new Float32Array(max * 3)),
      (this.vel = new Float32Array(max * 3)),
      (this.tint = new Float32Array(max * 3)),
      (this.life = new Float32Array(max)),
      (this.span = new Float32Array(max)),
      (this.s0 = new Float32Array(max)),
      (this.s1 = new Float32Array(max)),
      (this.lift = new Float32Array(max)),
      (this.drag = new Float32Array(max)),
      (this.aSize = new Float32Array(max)),
      (this.aAge = new Float32Array(max).fill(1)),
      (this.aSeed = new Float32Array(max)));
    const f = new InstancedBufferGeometry();
    ((f.instanceCount = max),
      f.setAttribute("position", new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)),
      f.setIndex([0, 1, 2, 0, 2, 3]),
      f.setAttribute("iPos", new InstancedBufferAttribute(this.pos, 3)),
      f.setAttribute("aTint", new InstancedBufferAttribute(this.tint, 3)),
      f.setAttribute("aSize", new InstancedBufferAttribute(this.aSize, 1)),
      f.setAttribute("aAge", new InstancedBufferAttribute(this.aAge, 1)),
      f.setAttribute("aSeed", new InstancedBufferAttribute(this.aSeed, 1)));
    const value = op(t),
      m = new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        blendEquation: AddEquation,
        uniforms: {
          uTex: {
            value,
          },
          uScale: {
            value: 600,
          },
          uTime: {
            value: 0,
          },
          uAmb: {
            value: 1,
          },
          uGrid: {
            value: new Vector2(n, s),
          },
          uLoop: {
            value: loop,
          },
          uGlow: {
            value: glow,
          },
          uThin: {
            value: thin,
          },
          uOpacity: {
            value: opacity,
          },
          uFade: {
            value: loop ? 0.55 : fade,
          },
          uDetail: {
            value: detail,
          },
        },
        vertexShader: `attribute float aSize, aAge, aSeed; attribute vec3 aTint, iPos; varying float vAge, vSeed, vNear; varying vec3 vTint; varying vec2 vUv;
        void main(){ vAge = aAge; vSeed = aSeed; vTint = aTint; vUv = vec2(position.x + 0.5, 0.5 - position.y); vec4 mv = modelViewMatrix * vec4(iPos, 1.0); vNear = smoothstep(1.5, 1.5 + aSize * 0.45, -mv.z); mv.xy += position.xy * aSize * 1.1; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `varying float vAge, vSeed, vNear; varying vec3 vTint; varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uGrid; uniform float uTime, uAmb, uLoop, uGlow, uThin, uOpacity, uFade, uDetail;
        float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1, 0)), f.x), mix(fh(i + vec2(0, 1)), fh(i + vec2(1, 1)), f.x), f.y); }
        vec4 cell(float i, vec2 uv){ vec2 c = vec2(mod(i, uGrid.x), floor(i / uGrid.x)); vec2 px = 0.6 / vec2(textureSize(uTex, 0)); return texture2D(uTex, clamp((c + uv) / uGrid, c / uGrid + px, (c + 1.0) / uGrid - px)); }
        void main(){
          if (vAge >= 1.0) discard;
          vec2 uv = vUv; uv.x = (uv.x - 0.5) * uThin + 0.5; if (uv.x < 0.0 || uv.x > 1.0) discard;
          if (fract(vSeed * 7.13) > 0.5) uv.x = 1.0 - uv.x;                                   // half of them mirrored, so repeats are harder to spot
          float n = uGrid.x * uGrid.y, f = uLoop > 0.0 ? mod(vSeed * n + uTime * uLoop, n) : mix(min(2.0, n * 0.08), n - 1.0, vAge);
          float i0 = floor(f), i1 = uLoop > 0.0 ? mod(i0 + 1.0, n) : min(i0 + 1.0, n - 1.0);
          vec4 t = mix(cell(i0, uv), cell(i1, uv), f - i0);
          /* 2026-11-20: the flame film is 64 x 128 pixels a frame, so a flame a few metres tall was a soft blob. The film now gives only the flame's
             shape and glow; rising noise eats the outline into tongues and breaks up the inside, and the colour is pulled part-way to a fire ramp (yellow heart, orange body, dark red fringe). */
          if (uDetail > 0.5) { float m = max(t.r, max(t.g, t.b)) * t.a; vec2 q = vec2(uv.x * 3.2 + vSeed * 17.0, uv.y * 4.6 + uTime * 2.8 + vSeed * 5.0);
            float nz = fn(q) * 0.6 + fn(q * 2.1 + 3.7) * 0.28 + fn(q * 4.3 + 9.1) * 0.12; float v = m * (0.36 + 0.95 * nz) * mix(0.72, 1.1, uv.y);
            vec3 ramp = mix(vec3(0.6, 0.07, 0.0), vec3(1.0, 0.42, 0.05), smoothstep(0.12, 0.42, v)); ramp = mix(ramp, vec3(1.0, 0.74, 0.3), smoothstep(0.66, 1.05, v));
            float cut = smoothstep(0.06, 0.42, v); t = vec4(mix(t.rgb * vec3(1.0, 0.8, 0.55), ramp, 0.72) * (0.62 + 0.5 * nz),            /* paired critic 3: flames were cream-white with no orange-to-red falloff */ t.a * cut * (0.75 + 0.25 * nz)); }
          vec2 e = abs(uv - 0.5); float a = t.a * uOpacity * vNear * (1.0 - smoothstep(0.36, 0.5, max(e.x, e.y))) * smoothstep(0.0, 0.05, vAge + 0.01) * (1.0 - smoothstep(uFade, 1.0, vAge));
          if (a < 0.004) discard;
          float hot = smoothstep(0.45, 0.95, max(t.r, max(t.g, t.b)) - 0.6 * t.b);            // flame is bright and warm; smoke is grey
          vec3 col = t.rgb * vTint * mix(uAmb, 1.0 + uGlow, hot);                            // fire pushes into the bloom range, smoke takes the sky's light
          gl_FragColor = vec4(col * a, a * mix(1.0, 0.55, hot * step(0.5, uGlow)));          // the hottest gas adds light rather than covering what is behind it
        }`,
      });
    ((this.points = new Mesh(f, m)), (this.points.frustumCulled = false), (this.points.renderOrder = order));
  }
  emit(e, t, n, s, a, r, o, l, c, h = 1, u = 1, f = 1, d = 0, m = 1.2) {
    const b = this.head;
    ((this.head = (this.head + 1) % this.max),
      (this.pos[b * 3] = e),
      (this.pos[b * 3 + 1] = t),
      (this.pos[b * 3 + 2] = n),
      (this.vel[b * 3] = s),
      (this.vel[b * 3 + 1] = a),
      (this.vel[b * 3 + 2] = r),
      (this.tint[b * 3] = h),
      (this.tint[b * 3 + 1] = u),
      (this.tint[b * 3 + 2] = f),
      (this.life[b] = o),
      (this.span[b] = o),
      (this.s0[b] = l),
      (this.s1[b] = c),
      (this.lift[b] = d),
      (this.drag[b] = m),
      (this.aSeed[b] = Math.random()),
      (this.aAge[b] = 0));
  }
  update(e, t) {
    for (let s = 0; s < this.max; s++) {
      if (this.life[s] <= 0) {
        this.aAge[s] < 1 && ((this.aAge[s] = 1), (this.aSize[s] = 0));
        continue;
      }
      this.life[s] -= e;
      const a = Math.exp(-this.drag[s] * e);
      ((this.vel[s * 3] *= a),
        (this.vel[s * 3 + 2] *= a),
        (this.vel[s * 3 + 1] = this.vel[s * 3 + 1] * a + this.lift[s] * e),
        (this.pos[s * 3] += this.vel[s * 3] * e),
        (this.pos[s * 3 + 1] += this.vel[s * 3 + 1] * e),
        (this.pos[s * 3 + 2] += this.vel[s * 3 + 2] * e));
      const r = Math.min(1, 1 - this.life[s] / this.span[s]);
      ((this.aAge[s] = r), (this.aSize[s] = this.s0[s] + (this.s1[s] - this.s0[s]) * (1 - Math.exp(-3.5 * r))));
    }
    const n = this.points.geometry.attributes;
    ((n.iPos.needsUpdate = n.aTint.needsUpdate = n.aSize.needsUpdate = n.aAge.needsUpdate = n.aSeed.needsUpdate = true),
      (this.points.material.uniforms.uTime.value = t));
  }
}
export function makeFx(scene) {
  const add = new Pool(2600, true),
    soft = new Pool(2200, false),
    vol = new u_(3200),
    bub = new Pool(5200, false, c_()),
    a = new Dr(24, "boom", 5, 5, {
      glow: 0,
      order: 11,
      fade: 0.38,
    }),
    r = new Dr(48, "boom2", 5, 5, {
      glow: 0,
      order: 11,
      fade: 0.38,
    }),
    o = new Dr(64, "puff", 5, 5, {
      order: 10,
      opacity: 0.6,
    }),
    l = new Dr(260, "smoke", 8, 8, {
      order: 10,
      opacity: 0.7,
    }),
    c = new Dr(600, "flame", 16, 4, {
      loop: 28,
      glow: 0.3,
      order: 12,
      thin: 2,
      detail: 1,
    }),
    h = new Dr(1100, "smoke", 8, 8, {
      order: 9,
      opacity: 0.34,
      fade: 0.3,
    }),
    flips = [a, r, o, l, c, h];
  scene.add(add.points, soft.points, bub.points, vol.points, ...flips.map((T) => T.points));
  const f = [],
    d = new RingGeometry(0.86, 1, 48);
  d.rotateX(-Math.PI / 2);
  const m = (T, S, y, _, life, color) => {
      const I = new Mesh(
        d,
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.9,
          blending: AdditiveBlending,
          depthWrite: false,
          side: DoubleSide,
          toneMapped: false,
        }),
      );
      (I.position.set(T, S, y),
        (I.renderOrder = 8),
        scene.add(I),
        f.push({
          m: I,
          t: 0,
          life,
          r1: _,
        }));
    },
    b = [],
    g = [],
    p = [],
    x = (() => {
      const T = document.createElement("canvas");
      T.width = T.height = 128;
      const S = T.getContext("2d"),
        y = S.createRadialGradient(64, 64, 4, 64, 64, 64);
      (y.addColorStop(0, "rgba(0,0,0,0.85)"),
        y.addColorStop(0.45, "rgba(0,0,0,0.55)"),
        y.addColorStop(1, "rgba(0,0,0,0)"),
        (S.fillStyle = y),
        S.fillRect(0, 0, 128, 128));
      for (let _ = 0; _ < 26; _++) {
        const C = Math.random() * 6.28,
          E = 10 + Math.random() * 20,
          I = 40 + Math.random() * 24;
        ((S.strokeStyle = `rgba(0,0,0,${0.15 + Math.random() * 0.25})`),
          (S.lineWidth = 1 + Math.random() * 3),
          S.beginPath(),
          S.moveTo(64 + Math.cos(C) * E, 64 + Math.sin(C) * E),
          S.lineTo(64 + Math.cos(C) * I, 64 + Math.sin(C) * I),
          S.stroke());
      }
      return new CanvasTexture(T);
    })(),
    v = new PlaneGeometry(1, 1);
  v.rotateX(-Math.PI / 2);
  const M = [],
    map = (() => {
      const T = document.createElement("canvas");
      T.width = T.height = 64;
      const S = T.getContext("2d"),
        y = S.createRadialGradient(32, 32, 0, 32, 32, 32);
      return (
        y.addColorStop(0, "rgba(255,170,70,0.9)"),
        y.addColorStop(0.35, "rgba(255,110,30,0.4)"),
        y.addColorStop(1, "rgba(255,80,10,0)"),
        (S.fillStyle = y),
        S.fillRect(0, 0, 64, 64),
        new CanvasTexture(T)
      );
    })();
  let P = 0;
  const w = Math.random;
  return {
    add,
    soft,
    vol,
    flips,
    bub,
    bubbles(T, S, y, _) {
      for (let C = 0; C < 3; C++)
        bub.emit(
          T + (w() - 0.5) * _ * 1.6,
          S + (w() - 0.5) * _,
          y + (w() - 0.5) * _ * 1.6,
          (w() - 0.5) * 0.6,
          0.3 + w() * 0.7,
          (w() - 0.5) * 0.6,
          3.5 + w() * 2.5,
          0.04 + w() * w() * 0.15,
          0.9,
          1,
          1,
          0.02,
          -0.1,
        );
    },
    update(T) {
      P += T;
      for (let S = p.length - 1; S >= 0; S--) ((p[S].t -= T), p[S].t <= 0 && (p[S].fn(), p.splice(S, 1)));
      for (let S = g.length - 1; S >= 0; S--) {
        const y = g[S];
        y.t += T;
        const _ = y.t / y.life;
        if (_ >= 1) {
          (y.lt && (scene.remove(y.lt), y.lt.material.dispose()), g.splice(S, 1));
          continue;
        }
        for (y.acc += T; y.acc > 0.05;)
          if (((y.acc -= 0.05), y.kind === "land")) {
            const C = 1 - _;
            if (
              (y.lt ||
                ((y.lt = new Mesh(
                  v,
                  new MeshBasicMaterial({
                    map,
                    transparent: true,
                    opacity: 0,
                    depthWrite: false,
                    depthTest: false,
                    blending: AdditiveBlending,
                    toneMapped: false,
                  }),
                )),
                y.lt.position.set(y.x, y.y + 0.12, y.z),
                y.lt.scale.setScalar(11),
                (y.lt.renderOrder = 3),
                scene.add(y.lt)),
              (y.lt.material.opacity = Math.min(1, y.t * 5) * C * (0.16 + 0.08 * w())),
              w() < 0.3 * C + 0.05)
            ) {
              const E = 0.9 + w() * w() * 3.2 * C + 0.4;
              c.emit(y.x + (w() - 0.5) * 2.6, y.y + E * 0.42, y.z + (w() - 0.5) * 2.6, 0, 0.2, 0, 0.7 + w() * 0.6, E * 0.8, E, 1, 1, 1, 0, 0);
            }
            if (w() < 0.2) {
              const E = 0.5 + w() * 0.25;
              l.emit(
                y.x + (w() - 0.5) * 1.2,
                y.y + 2 + w(),
                y.z + (w() - 0.5) * 1.2,
                y.wx + (w() - 0.5) * 0.6,
                3.4 + w() * 1.6,
                y.wz + (w() - 0.5) * 0.6,
                3.2 + w() * 1.6,
                2.5,
                7 + w() * 3,
                E,
                E,
                E,
                0.5,
                0.35,
              );
            }
            w() < 0.5 * C &&
              add.emit(
                y.x + (w() - 0.5) * 2,
                y.y + 0.3,
                y.z + (w() - 0.5) * 2,
                (w() - 0.5) * 5,
                3 + w() * 7,
                (w() - 0.5) * 5,
                0.5 + w() * 0.7,
                0.06 + w() * 0.06,
                1,
                0.6,
                0.2,
                0,
                6,
              );
          } else if (y.kind === "sea")
            (w() < 0.8 * (1 - _) &&
              vol.emit(
                y.x + (w() - 0.5) * 4,
                y.y + 0.2,
                y.z + (w() - 0.5) * 4,
                (w() - 0.5) * 3,
                1.5 + w() * 3,
                (w() - 0.5) * 3,
                0.8 + w() * 0.6,
                0.6,
                2.2 + w() * 1.6,
                0,
                0.92,
                0.96,
                1,
                2,
                -3,
              ),
              w() < 0.14 &&
                l.emit(
                  y.x + (w() - 0.5) * 1.5,
                  y.y + 1.5,
                  y.z + (w() - 0.5) * 1.5,
                  y.wx,
                  2.5 + w() * 1.5,
                  y.wz,
                  3.6 + w() * 2,
                  3,
                  9 + w() * 4,
                  1.5,
                  1.55,
                  1.6,
                  0.4,
                  0.4,
                ));
          else {
            for (let C = 0; C < 3; C++)
              soft.emit(
                y.x + (w() - 0.5) * 2.4,
                y.y + w() * 1.5,
                y.z + (w() - 0.5) * 2.4,
                (w() - 0.5) * 1.2,
                3 + w() * 5,
                (w() - 0.5) * 1.2,
                1.2 + w() * 1.2,
                0.07 + w() * 0.2,
                0.82,
                0.97,
                1,
                0.12,
                -3,
              );
            w() < 0.25 &&
              vol.emit(
                y.x + (w() - 0.5) * 3,
                y.y - 0.4,
                y.z + (w() - 0.5) * 3,
                (w() - 0.5) * 1.5,
                0.3 + w() * 0.5,
                (w() - 0.5) * 1.5,
                3 + w() * 2,
                1.6,
                6 + w() * 3,
                0,
                0.3,
                0.44,
                0.44,
                1,
                0.3,
              );
          }
      }
      for (let S = M.length - 1; S >= 0; S--) {
        const y = M[S];
        ((y.t += T),
          (y.m.material.opacity = Math.min(1, y.t * 6) * Math.max(0, 1 - Math.max(0, y.t - 14) / 6)),
          y.t > 20 && (scene.remove(y.m), y.m.material.dispose(), M.splice(S, 1)));
      }
      for (let S = b.length - 1; S >= 0; S--) {
        const y = b[S];
        for (
          y.t += T,
            y.vy -= 20 * T,
            y.x += y.vx * T,
            y.y += y.vy * T,
            y.z += y.vz * T,
            y.y < y.floor && ((y.y = y.floor), (y.vy = Math.abs(y.vy) * 0.3), (y.vx *= 0.6), (y.vz *= 0.6)),
            y.acc += Math.hypot(y.vx, y.vy, y.vz) * T;
          y.acc > y.gap;
        ) {
          ((y.acc -= y.gap), (y.gap = 0.9 + w() * 0.9));
          const _ = y.t / y.life,
            C = w();
          {
            const E = 0.42 + C * 0.2;
            (l.emit(y.x, y.y, y.z, y.vx * 0.06, 0.8, y.vz * 0.06, 1.3 + w() * 0.8, 0.9, 2.6 + w() * 1.6, E, E, E, 0.3, 1),
              add.emit(y.x, y.y, y.z, 0, 0, 0, 0.12, 0.5 * (1.2 - _), 1, 0.62, 0.22));
          }
        }
        y.t >= y.life && b.splice(S, 1);
      }
      (add.update(T), soft.update(T), bub.update(T), vol.update(T, P));
      for (const S of flips) S.update(T, P);
      for (let S = f.length - 1; S >= 0; S--) {
        const y = f[S];
        y.t += T;
        const _ = y.t / y.life;
        if (_ >= 1) {
          (scene.remove(y.m), y.m.material.dispose(), f.splice(S, 1));
          continue;
        }
        const C = 1 - Math.pow(1 - _, 3);
        (y.m.scale.setScalar(1 + y.r1 * C), (y.m.material.opacity = 0.9 * (1 - _) * (1 - _)));
      }
    },
    setScale(T) {
      ((add.points.material.uniforms.uScale.value = T * 0.9),
        (soft.points.material.uniforms.uScale.value = T * 0.9),
        (vol.points.material.uniforms.uScale.value = T * 0.9),
        (bub.points.material.uniforms.uScale.value = T * 0.9));
    },
    ringAt(T, S, y, _, C, E, I, L) {
      m(T, S, y, _, C, new Color(E, I, L));
    },
    setAmbient(T) {
      vol.points.material.uniforms.uAmb.value = T;
      for (const S of flips) S.points.material.uniforms.uAmb.value = T;
    },
    grit(T, S, y, _, C) {
      add.emit(T, S, y, _ + (w() - 0.5) * 5, 0.5 + w() * 2.5, C + (w() - 0.5) * 5, 0.35 + w() * 0.4, 0.07 + w() * 0.06, 1, 0.5 + w() * 0.25, 0.12, -0.1, 6);
    },
    exhaust(T, S, y, _, C, E) {
      const I = C === 2 ? [1, 0.45, 0.12] : C === 1 ? [0.45, 0.85, 1] : [0.35, 0.6, 1];
      (add.emit(
        T.x,
        T.y,
        T.z,
        S + (w() - 0.5) * 2,
        y + (w() - 0.5) * 2,
        _ + (w() - 0.5) * 2,
        0.06 + w() * 0.06 + C * 0.03,
        0.2 + C * 0.1,
        I[0],
        I[1],
        I[2],
        -0.15,
      ),
        E &&
          w() < 0.35 &&
          soft.emit(
            T.x,
            T.y,
            T.z,
            S * 0.05 + (w() - 0.5) * 2,
            1.5 + w() * 2.5,
            _ * 0.05 + (w() - 0.5) * 2,
            0.7 + w() * 0.6,
            0.04 + w() * 0.06,
            0.75,
            0.95,
            1,
            0.04,
          ));
    },
    dust(T, S, y, _) {
      if (_ === "land") {
        if (w() < 0.6) {
          const C = this.cold,
            E = 0.85 + w() * 0.3;
          h.emit(
            T + (w() - 0.5) * 2.4,
            S + 0.5,
            y + (w() - 0.5) * 2.4,
            (w() - 0.5) * 3,
            0.8 + w() * 1.8,
            (w() - 0.5) * 3,
            1 + w() * 0.8,
            1.3,
            4.2 + w() * 2.4,
            (C ? 1.75 : 1.55) * E,
            (C ? 1.85 : 1.28) * E,
            (C ? 2 : 0.98) * E,
            0.3,
            0.9,
          );
        }
      } else
        _ === "skim"
          ? soft.emit(
              T + (w() - 0.5) * 2,
              S + 0.1,
              y + (w() - 0.5) * 2,
              (w() - 0.5) * 7,
              3 + w() * 6,
              (w() - 0.5) * 7,
              0.4 + w() * 0.3,
              0.2,
              0.92,
              0.98,
              1,
              0.45,
              14,
            )
          : soft.emit(
              T + (w() - 0.5) * 2,
              S - 0.4,
              y + (w() - 0.5) * 2,
              (w() - 0.5) * 2,
              0.5 + w(),
              (w() - 0.5) * 2,
              0.8 + w() * 0.6,
              0.2,
              0.45,
              0.6,
              0.55,
              0.5,
            );
    },
    sparks(T, S, y, _ = 8, C = false) {
      if (C) {
        for (let E = 0; E < _; E++) soft.emit(T, S, y, (w() - 0.5) * 8, w() * 5, (w() - 0.5) * 8, 0.5 + w() * 0.5, 0.05 + w() * 0.08, 0.8, 0.97, 1, 0.05, -3);
        return;
      }
      for (let E = 0; E < _; E++) {
        const I = w();
        add.emit(T, S, y, (w() - 0.5) * 30, w() * 16, (w() - 0.5) * 30, 0.25 + w() * 0.5, 0.06 + w() * 0.1, 1, 0.55 + I * 0.4, 0.15 + I * 0.5, -0.04, 30);
      }
      add.emit(T, S, y, 0, 0, 0, 0.07, 1.1, 1, 0.9, 0.7);
    },
    impact(T, S, y, _ = 20, C = "land", E = 0, I = 0) {
      const L = Math.max(0.35, Math.min(1.6, _ / 30));
      if (C === "deep") {
        for (let ae = 0; ae < 24 + 30 * L; ae++)
          soft.emit(T, S, y, (w() - 0.5) * 12 * L, (w() - 0.3) * 8 * L, (w() - 0.5) * 12 * L, 0.6 + w() * 0.6, 0.06 + w() * 0.1, 0.8, 0.97, 1, 0.05, -3);
        for (let ae = 0; ae < 6; ae++) this.bubbles(T, S, y, 1.2 + L);
        add.emit(T, S, y, 0, 0, 0, 0.1, 2.2 + 2.4 * L, 0.7, 0.95, 1);
        return;
      }
      (add.emit(T, S, y, 0, 0, 0, 0.09, 2.6 + 3.2 * L, 1, 0.92, 0.72),
        add.emit(T, S, y, 0, 0, 0, 0.16, 1.2 + 1.4 * L, 1, 0.7, 0.35),
        m(T, S + 0.1, y, 1.6 + 2.2 * L, 0.26, new Color(1.6, 1.3, 0.9)));
      const U = Math.round(22 + 46 * L);
      for (let ae = 0; ae < U; ae++) {
        const ue = w(),
          _e = w() * 6.28,
          Ee = (8 + w() * 30) * (0.6 + 0.5 * L);
        add.emit(
          T,
          S,
          y,
          Math.cos(_e) * Ee - E * 0.25,
          2 + w() * 20 * (0.6 + 0.4 * L),
          Math.sin(_e) * Ee - I * 0.25,
          0.3 + w() * 0.65,
          0.07 + w() * 0.12,
          1,
          0.55 + ue * 0.4,
          0.15 + ue * 0.5,
          -0.04,
          30,
        );
      }
      const O = this.cold,
        V = C === "skim" ? [0.92, 0.98, 1] : O ? [0.78, 0.84, 0.9] : [0.36, 0.29, 0.23];
      for (let ae = 0; ae < 8 + 12 * L; ae++) {
        const ue = w() * 6.28,
          _e = 3 + w() * 11 * L;
        soft.emit(
          T,
          S,
          y,
          Math.cos(ue) * _e - E * 0.15,
          4 + w() * 11 * L,
          Math.sin(ue) * _e - I * 0.15,
          0.6 + w() * 0.5,
          0.035 + w() * 0.05,
          V[0],
          V[1],
          V[2],
          0,
          24,
        );
      }
      if (C === "skim") this.splash(T, S - 0.4, y);
      else for (let ae = 0; ae < 5 + 4 * L; ae++) this.dust(T, S - 0.6, y, "land");
    },
    grind(T, S, y, _, C, E, I) {
      for (let L = 0; L < E; L++)
        if (I)
          soft.emit(T, S, y, _ * 0.2 + (w() - 0.5) * 3, 1 + w() * 2, C * 0.2 + (w() - 0.5) * 3, 0.5 + w() * 0.4, 0.04 + w() * 0.05, 0.8, 0.97, 1, 0.04, -3);
        else {
          const U = w();
          add.emit(
            T,
            S,
            y,
            _ * (0.5 + w() * 0.6) + (w() - 0.5) * 7,
            1 + w() * 7,
            C * (0.5 + w() * 0.6) + (w() - 0.5) * 7,
            0.18 + w() * 0.45,
            0.04 + w() * 0.07,
            1,
            0.6 + U * 0.4,
            0.2 + U * 0.6,
            -0.03,
            26,
          );
        }
    },
    kick(T, S, y, _) {
      for (let C = 0; C < 10; C++) {
        const E = w() * 6.28,
          I = 4 + w() * 6;
        _ === "land"
          ? C % 2 === 0 && vol.emit(T, S + 0.2, y, Math.cos(E) * I, 0.5, Math.sin(E) * I, 0.7 + w() * 0.4, 0.5, 2.2 + w(), 0, 0.66, 0.56, 0.44, 3, 0.5)
          : _ === "skim"
            ? soft.emit(T, S + 0.1, y, Math.cos(E) * I, 3 + w() * 5, Math.sin(E) * I, 0.5 + w() * 0.3, 0.22, 0.92, 0.98, 1, 0.5, 14)
            : soft.emit(T, S, y, Math.cos(E) * I * 0.4, 0.5 + w(), Math.sin(E) * I * 0.4, 0.9 + w() * 0.5, 0.12, 0.6, 0.8, 0.8, 0.4, -2);
      }
    },
    scatter(T, S, y, _) {
      for (let C = 0; C < 26; C++)
        soft.emit(
          T,
          S,
          y,
          (w() - 0.5) * 14,
          w() * 9,
          (w() - 0.5) * 14,
          0.6 + w() * 0.5,
          0.25 + w() * 0.3,
          _ ? 0.5 : 0.7,
          _ ? 0.75 : 0.55,
          _ ? 0.8 : 0.4,
          0.8,
          _ ? -2 : 6,
        );
      for (let C = 0; C < 12; C++) add.emit(T, S, y, (w() - 0.5) * 20, w() * 12, (w() - 0.5) * 20, 0.3 + w() * 0.3, 0.14, 1, 0.8, 0.4, 0, 12);
    },
    explode(T, S, y, _, C = 0, E = 0, I = S - 1) {
      if (_) {
        (add.emit(T, S, y, 0, 0, 0, 0.12, 9, 0.8, 1, 1),
          g.push({
            x: T,
            y: S,
            z: y,
            t: 0,
            life: 3.2,
            acc: 0,
            kind: "deep",
            wx: 0,
            wz: 0,
          }));
        for (let L = 0; L < 9; L++) {
          const U = w() * 6.28,
            O = (w() - 0.3) * 1.4,
            V = 3 + w() * 8;
          vol.emit(
            T,
            S,
            y,
            Math.cos(U) * Math.cos(O) * V,
            Math.sin(O) * V,
            Math.sin(U) * Math.cos(O) * V,
            1.2 + w() * 0.8,
            1.5,
            5 + w() * 3,
            0,
            0.75,
            0.95,
            1,
            2.6,
            1.5,
          );
        }
        for (let L = 0; L < 8; L++)
          vol.emit(
            T + (w() - 0.5) * 2,
            S,
            y + (w() - 0.5) * 2,
            C * 0.2 + (w() - 0.5) * 3,
            0.5 + w(),
            E * 0.2 + (w() - 0.5) * 3,
            2.4 + w() * 1.4,
            2,
            6 + w() * 3,
            0,
            0.22,
            0.36,
            0.38,
            1.6,
            0.8,
          );
        for (let L = 0; L < 220; L++) {
          const U = w() * 6.28,
            O = (w() - 0.5) * 3,
            V = w() * w() * 16;
          soft.emit(
            T + (w() - 0.5) * 2,
            S + (w() - 0.5) * 2,
            y + (w() - 0.5) * 2,
            C * 0.3 + Math.cos(U) * Math.cos(O) * V,
            Math.sin(O) * V + 1 + w() * 5,
            E * 0.3 + Math.sin(U) * Math.cos(O) * V,
            0.8 + w() * 2,
            0.04 + w() * w() * 0.5,
            0.8,
            0.97,
            1,
            0.1,
            -4,
          );
        }
        for (let L = 0; L < 30; L++)
          add.emit(T, S, y, (w() - 0.5) * 26, (w() - 0.5) * 26, (w() - 0.5) * 26, 0.2 + w() * 0.3, 0.3 + w() * 0.5, 0.6, 0.95, 1, 0.6, 0);
        return;
      }
      (add.emit(T, S + 0.6, y, 0, 0, 0, 0.07, 9, 1, 0.95, 0.82),
        m(T, S - 0.5, y, 22, 0.28, new Color(1.6, 1.2, 0.8)),
        a.emit(T, S + 4.6, y, C * 0.35, 1.2, E * 0.35, 1.5 + w() * 0.3, 12, 20, 0.82, 0.7, 0.56, 0.5, 1.6));
      {
        const L = Math.hypot(C, E),
          U = L > 1 ? C / L : 0,
          O = L > 1 ? E / L : 0;
        for (let V = 1; V <= 2 && L > 4; V++) {
          const ae = T + U * V * 5.5,
            ue = y + O * V * 5.5,
            _e = 10 - V * 2 + w() * 3;
          p.push({
            t: V * 0.11,
            fn: () => {
              (r.emit(ae, S + 2.4, ue, C * 0.6, 1.5, E * 0.6, 1.2 + w() * 0.4, _e * 0.5, _e, 0.85, 0.74, 0.6, 0.6, 1.8),
                o.emit(ae, S + 0.8, ue, C * 0.3, 0.5, E * 0.3, 1.4, 4, 9, 0.95, 0.82, 0.68, 0.3, 2.4));
            },
          });
        }
      }
      for (let L = 0; L < 1; L++) {
        const U = w() * 6.28,
          O = 3 + w() * 3,
          V = T + Math.cos(U) * O,
          ae = y + Math.sin(U) * O,
          ue = 8 + w() * 5;
        p.push({
          t: 0.06 + w() * 0.16,
          fn: () =>
            r.emit(
              V,
              S + 2.8 + w() * 1.5,
              ae,
              C * 0.5 + Math.cos(U) * 3,
              2,
              E * 0.5 + Math.sin(U) * 3,
              1.3 + w() * 0.5,
              ue * 0.45,
              ue,
              0.85,
              0.74,
              0.6,
              0.6,
              1.8,
            ),
        });
      }
      for (let L = 0; L < 7; L++) {
        const U = w() * 6.28,
          O = 9 + w() * 16;
        b.push({
          x: T,
          y: S + 0.6,
          z: y,
          vx: C * 0.7 + Math.cos(U) * O,
          vy: 7 + w() * 13,
          vz: E * 0.7 + Math.sin(U) * O,
          t: 0,
          life: 0.7 + w() * 0.7,
          acc: 0,
          gap: 0.2,
          floor: S - 0.6,
        });
      }
      (g.push({
        x: T,
        y: S - 0.6,
        z: y,
        t: 0,
        life: 5.5,
        acc: 0,
        kind: "land",
        wx: 1.2 + w(),
        wz: 0.6 * (w() - 0.5),
      }),
        p.push({
          t: 0.5,
          fn: () => {
            for (let L = 0; L < 3; L++) {
              const U = 0.5 + w() * 0.2;
              l.emit(
                T + (w() - 0.5) * 4,
                S + 4 + w() * 3,
                y + (w() - 0.5) * 4,
                C * 0.2 + (w() - 0.5) * 2,
                3 + w() * 2.5,
                E * 0.2 + (w() - 0.5) * 2,
                3 + w() * 1.5,
                6,
                11 + w() * 3,
                U,
                U,
                U,
                0.6,
                0.5,
              );
            }
          },
        }));
      {
        const L = new Mesh(
          v,
          new MeshBasicMaterial({
            map: x,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
          }),
        );
        (L.position.set(T, I + 0.04, y),
          L.scale.setScalar(15 + w() * 4),
          (L.rotation.y = w() * 6.28),
          (L.renderOrder = 2),
          scene.add(L),
          M.push({
            m: L,
            t: 0,
          }));
      }
      for (let L = 0; L < 5; L++) {
        const U = (L / 5) * 6.28 + w(),
          O = 9 + w() * 5;
        o.emit(
          T + Math.cos(U) * 2,
          S + 0.6,
          y + Math.sin(U) * 2,
          Math.cos(U) * O,
          0.6,
          Math.sin(U) * O,
          1.5 + w() * 0.7,
          6,
          12 + w() * 4,
          0.95,
          0.82,
          0.68,
          0.3,
          2.4,
        );
      }
      for (let L = 0; L < 46; L++) {
        const U = w() * 6.28,
          O = 12 + w() * 36;
        add.emit(T, S + 0.5, y, C + Math.cos(U) * O, 6 + w() * 24, E + Math.sin(U) * O, 0.7 + w() * 1.2, 0.09 + w() * 0.14, 1, 0.6 + w() * 0.3, 0.2, -0.05, 26);
      }
    },
    ambientBubbles(T) {
      soft.emit(T.x + (w() - 0.5) * 70, T.y - 6 + (w() - 0.5) * 14, T.z + (w() - 0.5) * 70, 0, 1.2 + w() * 1.6, 0, 3.5, 0.05 + w() * 0.08, 0.7, 0.95, 1);
    },
    ember(T, S, y, _) {
      if (_) {
        soft.emit(T, S, y, (w() - 0.5) * 1.5, 0.8 + w() * 1.5, (w() - 0.5) * 1.5, 0.8 + w() * 0.6, 0.06 + w() * 0.1, 0.8, 0.97, 1, 0.08, -3);
        return;
      }
      w() < 0.6 &&
        vol.emit(
          T,
          S,
          y,
          (w() - 0.5) * 0.8,
          0.4 + w() * 0.8,
          (w() - 0.5) * 0.8,
          0.5 + w() * 0.7,
          0.15 + w() * 0.2,
          0.5 + w() * 1,
          0.9 + w() * 0.4,
          0.16,
          0.15,
          0.145,
          1.4,
          1.8,
        );
    },
    burn(T, S, y) {
      if (w() < 0.3) {
        const _ = 0.5 + w() * 0.7;
        c.emit(T, S + _ * 0.4, y, 0, 0.1, 0, 0.6 + w() * 0.5, _ * 0.8, _, 1, 1, 1, 0, 0);
      }
      w() < 0.12 && l.emit(T, S + 1, y, 0.6, 2.2, 0.2, 2.4 + w(), 1.2, 4 + w() * 2, 0.3, 0.3, 0.3, 0.4, 0.4);
    },
    seaSite(T, S, y) {
      m(T, S + 0.15, y, 20, 0.55, new Color(1.5, 1.6, 1.7));
      for (let _ = 0; _ < 10; _++) {
        const C = (_ / 10) * 6.28 + w(),
          E = 2 + w() * 5;
        this.splash(T + Math.cos(C) * E, S, y + Math.sin(C) * E);
      }
      for (let _ = 0; _ < 4; _++) {
        const C = w() * 6.28;
        o.emit(T + Math.cos(C) * 3, S + 1.2, y + Math.sin(C) * 3, Math.cos(C) * 5, 3, Math.sin(C) * 5, 1.6 + w() * 0.6, 4, 10, 1.5, 1.55, 1.6, 0.2, 2);
      }
      (o.emit(T, S + 3, y, 0, 2.5, 0, 2.2, 6, 14, 1.5, 1.55, 1.6, 0.5, 1.2),
        g.push({
          x: T,
          y: S,
          z: y,
          t: 0,
          life: 4,
          acc: 0,
          kind: "sea",
          wx: 1 + w(),
          wz: 0.5 * (w() - 0.5),
        }));
      for (let _ = 0; _ < 26; _++) {
        const C = (_ / 26) * 6.28 + w() * 0.3,
          E = 5 + w() * 7;
        vol.emit(
          T + Math.cos(C) * 1.5,
          S + 0.2,
          y + Math.sin(C) * 1.5,
          Math.cos(C) * E,
          6 + w() * 8,
          Math.sin(C) * E,
          0.9 + w() * 0.6,
          0.7,
          2.4 + w() * 2.2,
          0,
          0.92,
          0.96,
          1,
          1.6,
          -9,
        );
      }
    },
    spray(T, S, y, _, C, E) {
      for (let I = 0; I < 9; I++)
        soft.emit(
          T + (w() - 0.5) * 0.4,
          S,
          y + (w() - 0.5) * 0.4,
          _ * (0.6 + w() * 0.8),
          C * (0.6 + w() * 0.8),
          E * (0.6 + w() * 0.8),
          0.3 + w() * 0.3,
          0.04 + w() * 0.06,
          0.9,
          0.96,
          1,
          0.3,
          16,
        );
    },
    splash(T, S, y) {
      for (let _ = 0; _ < 16; _++) {
        const C = w() * 6.28,
          E = 2 + w() * 5;
        soft.emit(T, S + 0.1, y, Math.cos(C) * E, 5 + w() * 8, Math.sin(C) * E, 0.6 + w() * 0.4, 0.3, 0.92, 0.98, 1, 0.6, 16);
      }
    },
    limp(T, S, y, _) {
      _
        ? w() < 0.5 && soft.emit(T, S, y, w() - 0.5, 1 + w(), w() - 0.5, 0.8, 0.07, 0.8, 0.97, 1, 0.05, -3)
        : w() < 0.5 && vol.emit(T, S, y, w() - 0.5, 0.6 + w(), w() - 0.5, 1.1 + w() * 0.7, 0.4, 2 + w(), 0, 0.1, 0.095, 0.09, 1.2, 1.8);
    },
    hurt(T, S, y, _, C, E, I) {
      if (I) {
        w() < 0.25 * E && soft.emit(T, S, y, w() - 0.5, 1 + w(), w() - 0.5, 0.8, 0.07, 0.8, 0.97, 1, 0.05, -3);
        return;
      }
      const L = E === 1 ? 0.42 : E === 2 ? 0.26 : 0.16;
      if (
        (w() < 0.3 + 0.2 * E &&
          vol.emit(
            T,
            S + 0.3,
            y,
            _ * 0.2 + (w() - 0.5),
            1.6 + w() * 1.4,
            C * 0.2 + (w() - 0.5),
            0.6 + w() * 0.45,
            0.28 + 0.1 * E,
            1.3 + w() * 0.8 + E * 0.35,
            0,
            L,
            L * 0.97,
            L * 0.94,
            1.2,
            3.6,
          ),
        E >= 3 && w() < 0.55)
      ) {
        const U = 0.4 + w() * 0.45;
        c.emit(T, S + 0.1, y, _ * 0.7, 0.5, C * 0.7, 0.22 + w() * 0.2, U * 0.7, U, 1, 1, 1, 0, 0);
      }
    },
    puff(T, S, y, _, C) {
      for (let E = 0; E < 2; E++)
        soft.emit(
          T + (w() - 0.5) * 0.3,
          S + (w() - 0.5) * 0.2,
          y + (w() - 0.5) * 0.3,
          _ + (w() - 0.5) * 2,
          0.6 + w(),
          C + (w() - 0.5) * 2,
          0.7 + w() * 0.5,
          0.5 + w() * 0.4,
          0.5,
          0.95,
          0.15,
          1.1,
        );
    },
    flash(T, S, y, _, C, E, I = 14) {
      for (let L = 0; L < I; L++) add.emit(T, S, y, (w() - 0.5) * 16, (w() - 0.2) * 12, (w() - 0.5) * 16, 0.25 + w() * 0.3, 0.16 + w() * 0.12, _, C, E, 0, 6);
    },
    confetti(T, S, y) {
      const _ = [
        [1, 0.25, 0.2],
        [1, 0.8, 0.15],
        [0.2, 0.9, 1],
        [0.4, 1, 0.45],
        [1, 0.4, 0.9],
        [1, 1, 1],
      ];
      for (let C = 0; C < 160; C++) {
        const E = _[C % _.length];
        add.emit(
          T + (w() - 0.5) * 14,
          S + w() * 5,
          y + (w() - 0.5) * 14,
          (w() - 0.5) * 18,
          4 + w() * 12,
          (w() - 0.5) * 18,
          1.4 + w() * 1.4,
          0.2 + w() * 0.16,
          E[0],
          E[1],
          E[2],
          0,
          9,
        );
      }
    },
    speedline(T, S, y, _, C) {
      const E = w() * 6.28,
        I = 5 + w() * 9,
        L = 26 + w() * 30,
        U = T.x + S.x * L + (y.x * Math.cos(E) + _.x * Math.sin(E)) * I,
        O = T.y + S.y * L + (y.y * Math.cos(E) + _.y * Math.sin(E)) * I,
        V = T.z + S.z * L + (y.z * Math.cos(E) + _.z * Math.sin(E)) * I;
      C ? soft.emit(U, O, V, 0, 0.6, 0, 0.5, 0.16, 0.8, 1, 1) : add.emit(U, O, V, 0, 0, 0, 0.3, 0.14, 0.7, 0.75, 0.8);
    },
  };
}
let nl = null;
let Xo = null;
export function streakTex() {
  if (nl) return nl;
  const i = document.createElement("canvas");
  ((i.width = 64), (i.height = 8));
  const e = i.getContext("2d"),
    t = e.createLinearGradient(0, 0, 64, 0);
  return (
    t.addColorStop(0, "rgba(255,255,255,0)"),
    t.addColorStop(0.35, "rgba(255,255,255,0.55)"),
    t.addColorStop(0.5, "rgba(255,255,255,1)"),
    t.addColorStop(0.65, "rgba(255,255,255,0.55)"),
    t.addColorStop(1, "rgba(255,255,255,0)"),
    (e.fillStyle = t),
    e.fillRect(0, 0, 64, 8),
    (nl = new CanvasTexture(i)),
    nl
  );
}
export function foamTex() {
  if (Xo) return Xo;
  const i = 256,
    e = document.createElement("canvas");
  e.width = e.height = i;
  const t = e.getContext("2d"),
    n = t.createImageData(i, i);
  let s = 3;
  const a = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296),
    r = new Float32Array(i * i);
  for (let c = 0; c < i * i; c++) r[c] = a();
  const o = (c, h, u) => {
      const f = c / u,
        d = h / u,
        m = Math.floor(f),
        b = Math.floor(d),
        g = f - m,
        p = d - b,
        x = g * g * (3 - 2 * g),
        v = p * p * (3 - 2 * p),
        M = (k, P) => r[(((P % i) + i) % i) * i + (((k % i) + i) % i)];
      return (M(m, b) * (1 - x) + M(m + 1, b) * x) * (1 - v) + (M(m, b + 1) * (1 - x) + M(m + 1, b + 1) * x) * v;
    },
    l = (c, h) => o(c, h, 6) * 0.5 + o(c, h, 13) * 0.33 + o(c, h, 29) * 0.17;
  for (let c = 0; c < i; c++)
    for (let h = 0; h < i; h++) {
      const u = h / (i - 1),
        f = Math.min(u, 1 - u) * 2,
        d = Math.exp(-Math.pow((f - 0.22) / 0.13, 2)),
        m = Math.max(0, l(h, c * 2) - 0.45) * 2.2 * Math.min(1, f * 3),
        b = Math.min(1, d * (0.45 + 0.9 * l(h * 2, c)) + m * 0.5) * Math.min(1, f * 4) * Math.min(1, f * 4),
        g = (c * i + h) * 4;
      ((n.data[g] = n.data[g + 1] = n.data[g + 2] = 255 * b), (n.data[g + 3] = 255));
    }
  return (t.putImageData(n, 0, 0), (Xo = new CanvasTexture(e)), (Xo.wrapT = RepeatWrapping), Xo);
}
export class Trail {
  constructor(e, t, { additive = true, color = 16777215, map = null } = {}) {
    ((this.n = t),
      (this.additive = additive),
      (this.fresh = true),
      (this.hist = new Float32Array(t * 6)),
      (this.pos = new Float32Array(t * 2 * 3)),
      (this.col = new Float32Array(t * 2 * 4)));
    const r = new Float32Array(t * 2 * 2);
    for (let c = 0; c < t; c++) r.set([0, (c / (t - 1)) * 3, 1, (c / (t - 1)) * 3], c * 4);
    const o = [];
    for (let c = 0; c < t - 1; c++) {
      const h = c * 2;
      o.push(h, h + 1, h + 2, h + 1, h + 3, h + 2);
    }
    const l = new BufferGeometry();
    (l.setAttribute("position", new BufferAttribute(this.pos, 3)),
      l.setAttribute("color", new BufferAttribute(this.col, 4)),
      l.setAttribute("uv", new BufferAttribute(r, 2)),
      l.setIndex(o),
      (this.mat = new MeshBasicMaterial({
        color,
        map: map || streakTex(),
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        toneMapped: false,
        blending: additive ? AdditiveBlending : NormalBlending,
        fog: !additive,
      })),
      (this.mesh = new Mesh(l, this.mat)),
      (this.mesh.frustumCulled = false),
      (this.mesh.renderOrder = additive ? 9 : 6),
      e.add(this.mesh));
  }
  reset() {
    this.fresh = true;
  }
  push(e, t, n, s, a, r, o, l = -1) {
    const c = this.n,
      h = this.hist;
    if (this.fresh) {
      for (let f = 0; f < c; f++) h.set([e, t, n, s, 0, a], f * 6);
      this.fresh = false;
    } else (h.copyWithin(6, 0, (c - 1) * 6), h.set([e, t, n, s, 0, a], 0));
    for (let f = 0; f < c; f++) {
      const d = f / (c - 1),
        m = r * (l < 0 ? 1 - d * 0.85 : 1 + d * l),
        b = f * 6,
        g = o * (1 - d) * (1 - d) * (1 - d) * Math.min(1, d * 7);
      this.pos.set([h[b] + h[b + 3] * m, h[b + 1], h[b + 2] + h[b + 5] * m, h[b] - h[b + 3] * m, h[b + 1], h[b + 2] - h[b + 5] * m], f * 6);
      const p = g;
      this.col.set([p, p, p, g, p, p, p, g], f * 8);
    }
    const u = this.mesh.geometry.attributes;
    ((u.position.needsUpdate = u.color.needsUpdate = true), (this.mesh.visible = o > 0.01));
  }
}
