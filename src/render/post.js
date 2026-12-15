import { Camera, HalfFloatType, Scene, ShaderMaterial, UniformsUtils, Vector2, Vector3, Vector4, WebGLRenderTarget } from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { Pass, FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

const G_ = new Scene();
const H_ = new Camera();
export class ViewsPass extends Pass {
  constructor(draw) {
    (super(), (this.draw = draw), (this.needsSwap = false));
  }
  render(e, t, n) {
    const s = n;
    if (
      ((s.scissorTest = false),
      s.viewport.set(0, 0, s.width, s.height),
      e.setRenderTarget(s),
      e.setClearColor(0, 1),
      e.clear(),
      this.draw(
        (a, r, o, l) => {
          (s.viewport.set(a, r, o, l), s.scissor.set(a, r, o, l), (s.scissorTest = true), e.setRenderTarget(s));
        },
        s.width,
        s.height,
      ),
      (s.scissorTest = false),
      s.viewport.set(0, 0, s.width, s.height),
      e.setRenderTarget(s),
      s.samples > 0)
    ) {
      const a = e.autoClear;
      ((e.autoClear = false), e.render(G_, H_), (e.autoClear = a));
    }
  }
}
export const GRADE = {
  uniforms: {
    tDiffuse: {
      value: null,
    },
    uRect: {
      value: [new Vector4(0, 0, 1, 1), new Vector4(0, 0, 0, 0)],
    },
    uSpeed: {
      value: [0, 0],
    },
    uKick: {
      value: [new Vector2(), new Vector2()],
    },
    uSunUV: {
      value: [new Vector3(), new Vector3()],
    },
    uUnder: {
      value: [0, 0],
    },
    uGr: {
      value: [new Vector4(1, 0, 0, 1), new Vector4(1, 0, 0, 1)],
    },
    uTime: {
      value: 0,
    },
    uExposure: {
      value: 1,
    },
    uAspect: {
      value: 1.78,
    },
    uPx: {
      value: new Vector3(0, 0, 0),
    },
  },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec4 uRect[2]; uniform float uSpeed[2]; uniform vec2 uKick[2]; uniform vec3 uSunUV[2]; uniform float uUnder[2]; uniform vec4 uGr[2]; uniform float uTime, uExposure, uAspect; uniform vec3 uPx; varying vec2 vUv;
    float lum(vec3 c){ float l = dot(c, vec3(0.299, 0.587, 0.114)); return l / (1.0 + l); }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 aces(vec3 x){ x *= 0.6; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main(){
      // which player's rectangle is this pixel in
      int vi = (uRect[1].z > 0.0 && vUv.x >= uRect[1].x && vUv.x <= uRect[1].x + uRect[1].z && vUv.y >= uRect[1].y && vUv.y <= uRect[1].y + uRect[1].w) ? 1 : 0;
      vec4 rc = vi == 1 ? uRect[1] : uRect[0]; float spd = vi == 1 ? uSpeed[1] : uSpeed[0]; float und = vi == 1 ? uUnder[1] : uUnder[0];
      vec2 lo = rc.xy + 0.0015, hi = rc.xy + rc.zw - 0.0015;
      vec2 p = (vUv - rc.xy) / rc.zw;                       // 0..1 inside the view
      vec2 c = p - vec2(0.5, 0.56);
      vec2 uv = vUv;
      // underwater: slow refraction wobble
      uv += und * vec2(sin(p.y * 22.0 + uTime * 1.7), cos(p.x * 18.0 + uTime * 1.3)) * 0.0016 * rc.zw;
      // speed: radial blur that leaves the centre sharp
      float amt = spd * smoothstep(0.3, 0.95, length(c)) * 0.058 * mix(1.0, 0.06, smoothstep(0.5, 0.68, p.y));            /* gauntlet r98: the blur streaked the whole sky; the reference blurs the ground and near scenery and keeps the sky sharp, so the top of the view is held back */            /* 2026-11-19 (reference): the ground and frame edges streak hard at speed, the machine stays sharp */
      vec3 col = vec3(0.0); float jit = hash(vUv * 913.0 + uTime) - 0.5;
      if (amt < 0.0006) col = texture2D(tDiffuse, clamp(uv, lo, hi)).rgb;
      else { for (int i = 0; i < 9; i++) {
        float t = (float(i) + jit) / 8.0;
        vec2 q = clamp(uv - c * rc.zw * amt * t, lo, hi);
        col += texture2D(tDiffuse, q).rgb;
      }
      col /= 9.0; }
      // light shafts (2026-11-18): march from this pixel toward the sun; wherever the path crosses sky brighter than white, light spills along it.
      // Cliffs, gates and hulls that stand between the eye and the sun cut the beams, which is what gives the air body.
      vec3 sv = vi == 1 ? uSunUV[1] : uSunUV[0];
      if (sv.z > 0.001) { vec2 sp = rc.xy + sv.xy * rc.zw, d = sp - uv; float dist = length(d * vec2(uAspect * rc.z / rc.w, 1.0) / rc.w), sh = 0.0, w = 1.0;
        if (dist < 1.1) for (int i = 0; i < 10; i++) { vec2 q = clamp(uv + d * ((float(i) + 0.5 + jit) / 10.0), lo, hi); vec3 s = texture2D(tDiffuse, q).rgb; sh += max(dot(s, vec3(0.3333)) - 1.15, 0.0) * w; w *= 0.89; }            // ten steps, and none beyond the distance at which the beam has faded to nothing
        col += vec3(1.0, 0.86, 0.62) * min(sh / 10.0, 1.2) * sv.z * (1.0 - smoothstep(0.25, 1.1, dist)) * mix(1.0, 0.5, und);
        col += vec3(1.0, 0.70, 0.42) * sv.z * (0.10 * exp(-dist * 2.2) + 0.05 * exp(-dist * 0.8)) * (1.0 - und); }            /* 2026-11-19: warm air around the sun whether or not a beam gets through */
      // a touch of lens fringe toward the corners
      vec2 kk = vi == 1 ? uKick[1] : uKick[0];
      float fr = dot(c, c) * 0.0035 * (1.0 + 6.0 * kk.x);
      col.r = mix(col.r, texture2D(tDiffuse, clamp(uv + c * rc.zw * fr, lo, hi)).r, mix(0.09, 0.7, kk.x));            /* 2026-11-19: fringe cut; it read as a cyan cast on rock at the frame edges */
      col.b = mix(col.b, texture2D(tDiffuse, clamp(uv - c * rc.zw * fr, lo, hi)).b, mix(0.09, 0.7, kk.x));
      if (kk.y > 0.001) { float ang = atan(c.y, c.x), rad = length(c), cell = floor(ang * 9.5493 * 2.0), hsh = hash(vec2(cell, 3.7)), w2 = abs(fract(ang * 9.5493 * 2.0) - 0.5);            /* boost streaks: thin bright lines running out from the vanishing point */
        float ln = step(0.66, hsh) * smoothstep(0.3, 0.04, w2) * smoothstep(0.18 + 0.25 * (1.0 - kk.y), 0.5, rad) * smoothstep(0.35, 0.0, abs(fract(rad * 1.6 - uTime * 3.5 + hsh * 7.0) - 0.5));
        col += vec3(1.0, 0.95, 0.86) * ln * kk.y * 0.275; }
      col = aces(col * uExposure);
      // grade: lifted teal shadows, warm highlights, firmer contrast and colour
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, 1.05);            // was 1.16: scanned surfaces carry their own colour and do not need pushing
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.3);
      col += vec3(0.0) * (1.0 - smoothstep(0.0, 0.5, l)) + vec3(0.02, 0.008, -0.016) * smoothstep(0.5, 1.0, l);
      col *= mix(1.0, 0.84, und) + vec3(0.0, 0.03, 0.05) * und;
      // vignette per view
      vec2 vc = (p - 0.5) * vec2(1.0, rc.w / rc.z / uAspect * 1.78);
      col *= 1.0 - smoothstep(0.42, 0.98, length(vc)) * 0.42;
      col = pow(max(col, 0.0), vec3(1.0 / 2.2));
      /* 2026-11-20: final grade fitted to the reference frames' measured tone (mean, spread, 5th and 95th percentile of brightness, saturation). The picture had no darks (5th percentile 0.20 to 0.29 against 0.13) and a third too much colour. Per zone: gain, black point, S-curve, saturation. */
      { vec4 gp = vi == 1 ? uGr[1] : uGr[0]; col = clamp(col * gp.x, 0.0, 1.0); col = clamp((col - gp.y) / (1.0 - gp.y), 0.0, 1.0); col += (col * col * (3.0 - 2.0 * col) - col) * gp.z; col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, gp.w); }
      col += (hash(vUv * 1531.0 + fract(uTime) * 7.0) - 0.5) * 0.022;
      // clean divider between the two views
      if (uRect[1].z > 0.0) { float dy = abs(vUv.y - 0.5), dx = abs(vUv.x - 0.5); float d = uRect[1].w < 0.75 ? dy : dx; col *= smoothstep(0.0012, 0.0032, d); }
      gl_FragColor = vec4(col, 1.0);
    }`,
};
export class GradePass extends Pass {
  constructor() {
    (super(),
      (this.material = new ShaderMaterial({
        uniforms: UniformsUtils.clone(GRADE.uniforms),
        vertexShader: GRADE.vertexShader,
        fragmentShader: GRADE.fragmentShader,
        depthTest: false,
        depthWrite: false,
      })),
      (this.quad = new FullScreenQuad(this.material)),
      (this.uniforms = this.material.uniforms));
  }
  render(e, t, n) {
    ((this.uniforms.tDiffuse.value = n.texture), e.setRenderTarget(this.renderToScreen ? null : t), this.quad.render(e));
  }
}
export const QUALITY = {
  high: {
    name: "High",
    samples: 2,
    bloom: true,
    shadow: 2048,
    ratio: 1.5,
  },
  medium: {
    name: "Medium",
    samples: 2,
    bloom: true,
    shadow: 1024,
    ratio: 1,
  },
  low: {
    name: "Low",
    samples: 0,
    bloom: false,
    shadow: 0,
    ratio: 1,
    lite: true,
  },
  mobile: {
    name: "Mobile",
    samples: 0,
    bloom: false,
    shadow: 0,
    ratio: 1.7,
    lite: true,
  },
};
export function makePost(i, e, t, n) {
  const s = QUALITY[e] || QUALITY.high,
    a = {
      ...s,
      samples: s.samples > 0 && n != null ? n : s.samples,
    },
    r = i.getDrawingBufferSize(new Vector2()),
    o = new WebGLRenderTarget(r.x, r.y, {
      type: HalfFloatType,
      samples: a.samples,
      depthBuffer: true,
      stencilBuffer: true,
    }),
    composer = new EffectComposer(i, o);
  (composer.setPixelRatio(1), composer.setSize(r.x, r.y), composer.addPass(new ViewsPass(t)));
  let bloom = null;
  if (a.bloom) {
    ((bloom = new UnrealBloomPass(new Vector2(r.x / 2, r.y / 2), 0.26, 0.5, 1.35)), composer.addPass(bloom));
    const f = bloom.materialHighPassFilter;
    ((f.fragmentShader = f.fragmentShader.replace(
      "vec4 texel = texture2D( tDiffuse, vUv );",
      "vec4 texel = texture2D( tDiffuse, vUv ); if (!(texel.r >= 0.0 && texel.g >= 0.0 && texel.b >= 0.0) || !(texel.r < 1e4 && texel.g < 1e4 && texel.b < 1e4)) texel = vec4(0.0); texel.rgb = min(texel.rgb, vec3(24.0));",
    )),
      (f.needsUpdate = true));
  }
  const grade = new GradePass();
  composer.addPass(grade);
  let u = null;
  return (
    a.fxaa && ((u = new ShaderPass(FXAAShader)), u.material.uniforms.resolution.value.set(1 / r.x, 1 / r.y), composer.addPass(u)),
    {
      composer,
      grade,
      bloom,
      q: a,
      setSize() {
        const f = i.getDrawingBufferSize(new Vector2());
        (composer.setSize(f.x, f.y), (grade.uniforms.uAspect.value = f.x / f.y), u && u.material.uniforms.resolution.value.set(1 / f.x, 1 / f.y));
      },
      render() {
        composer.render();
      },
      dispose() {
        (o.dispose(), composer.renderTarget1.dispose(), composer.renderTarget2.dispose(), bloom?.dispose(), grade.material.dispose(), u?.material.dispose());
      },
    }
  );
}
