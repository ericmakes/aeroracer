// HDR pipeline: every player view is drawn into one float target, then bloom,
// then a single grading pass (speed blur, underwater shimmer, tone map, grade,
// vignette, grain). Split screen shares the whole chain.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

class ViewsPass extends Pass {
  constructor(draw) { super(); this.draw = draw; this.needsSwap = false; }
  render(renderer, writeBuffer, readBuffer) {
    const rt = readBuffer;
    rt.scissorTest = false; rt.viewport.set(0, 0, rt.width, rt.height);
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear();
    this.draw((x, y, w, h) => { rt.viewport.set(x, y, w, h); rt.scissor.set(x, y, w, h); rt.scissorTest = true; renderer.setRenderTarget(rt); }, rt.width, rt.height);
    rt.scissorTest = false; rt.viewport.set(0, 0, rt.width, rt.height); renderer.setRenderTarget(rt);
  }
}

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uRect: { value: [new THREE.Vector4(0, 0, 1, 1), new THREE.Vector4(0, 0, 0, 0)] }, uSpeed: { value: [0, 0] }, uUnder: { value: [0, 0] },
              uTime: { value: 0 }, uExposure: { value: 1.0 }, uAspect: { value: 1.78 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec4 uRect[2]; uniform float uSpeed[2]; uniform float uUnder[2]; uniform float uTime, uExposure, uAspect; varying vec2 vUv;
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
      float amt = spd * smoothstep(0.32, 0.95, length(c)) * 0.05;
      vec3 col = vec3(0.0); float jit = hash(vUv * 913.0 + uTime) - 0.5;
      for (int i = 0; i < 9; i++) {
        float t = (float(i) + jit) / 8.0;
        vec2 q = clamp(uv - c * rc.zw * amt * t, lo, hi);
        col += texture2D(tDiffuse, q).rgb;
      }
      col /= 9.0;
      // a touch of lens fringe toward the corners
      float fr = dot(c, c) * 0.0035;
      col.r = mix(col.r, texture2D(tDiffuse, clamp(uv + c * rc.zw * fr, lo, hi)).r, 0.6);
      col.b = mix(col.b, texture2D(tDiffuse, clamp(uv - c * rc.zw * fr, lo, hi)).b, 0.6);
      col = aces(col * uExposure);
      // grade: lifted teal shadows, warm highlights, firmer contrast and colour
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, 1.16);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.38);
      col += vec3(-0.012, 0.008, 0.02) * (1.0 - smoothstep(0.0, 0.5, l)) + vec3(0.02, 0.008, -0.016) * smoothstep(0.5, 1.0, l);
      col *= mix(1.0, 0.84, und) + vec3(0.0, 0.03, 0.05) * und;
      // vignette per view
      vec2 vc = (p - 0.5) * vec2(1.0, rc.w / rc.z / uAspect * 1.78);
      col *= 1.0 - smoothstep(0.42, 0.98, length(vc)) * 0.42;
      col = pow(max(col, 0.0), vec3(1.0 / 2.2));
      col += (hash(vUv * 1531.0 + fract(uTime) * 7.0) - 0.5) * 0.022;
      // clean divider between the two views
      if (uRect[1].z > 0.0) { float dy = abs(vUv.y - 0.5), dx = abs(vUv.x - 0.5); float d = uRect[1].w < 0.75 ? dy : dx; col *= smoothstep(0.0012, 0.0032, d); }
      gl_FragColor = vec4(col, 1.0);
    }`,
};
class GradePass extends Pass {
  constructor() { super(); this.material = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(GRADE.uniforms), vertexShader: GRADE.vertexShader, fragmentShader: GRADE.fragmentShader, depthTest: false, depthWrite: false }); this.quad = new FullScreenQuad(this.material); this.uniforms = this.material.uniforms; }
  render(renderer, writeBuffer, readBuffer) {
    this.uniforms.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }
}

export const QUALITY = {
  high:   { name: 'High',   samples: 4, bloom: true,  shadow: 2048, ratio: 1.5 },
  medium: { name: 'Medium', samples: 2, bloom: true,  shadow: 1024, ratio: 1.0 },
  low:    { name: 'Low',    samples: 0, bloom: false, shadow: 0,    ratio: 1.0 },
};

export function makePost(renderer, quality, draw) {
  const q = QUALITY[quality] || QUALITY.high;
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: q.samples, depthBuffer: true });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(size.x, size.y);
  composer.addPass(new ViewsPass(draw));
  let bloom = null;
  if (q.bloom) { bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.26, 0.5, 1.35); composer.addPass(bloom); }
  const grade = new GradePass(); composer.addPass(grade);
  return {
    composer, grade, bloom, q,
    setSize() { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); composer.setSize(s.x, s.y); grade.uniforms.uAspect.value = s.x / s.y; },
    render() { composer.render(); },
    dispose() { rt.dispose(); composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); bloom?.dispose(); grade.material.dispose(); },
  };
}
