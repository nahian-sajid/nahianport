// @ts-nocheck: three ships no types and this file is mostly GPU plumbing.
import * as THREE from "three";

// Nahian's portrait, drawn from exactly 66,000 dots. scripts/portrait/dots.py makes the file from his photo.
export const DOTS = 66000;
const RING = 96;
const TAN15 = Math.tan(Math.PI / 12);
const TARGET_Y = -0.15;
const LIGHT_Z = 2.6;

const rgb = (hex: number) =>
  new THREE.Vector3((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

async function download(url: string, signal: AbortSignal, onProgress: (p: number) => void) {
  const res = await fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error(`Portrait ${res.status}`);
  const reader = res.body.getReader();
  const out = new Uint8Array(DOTS * 11);
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (got + value.length > out.length) throw new Error("Portrait file is the wrong size");
    out.set(value, got);
    got += value.length;
    onProgress(Math.min(0.99, got / out.length));
  }
  return parseDots(out.buffer, got);
}

/** Position (int16 x3), normal (int8 x3), tone and part (uint8), stored one block after another. */
export function parseDots(buffer: ArrayBuffer, size = buffer.byteLength) {
  if (size !== DOTS * 11) throw new Error("Portrait file is the wrong size");
  return {
    pos: Float32Array.from(new Int16Array(buffer, 0, DOTS * 3), (v) => (v / 32767) * 5),
    nor: Float32Array.from(new Int8Array(buffer, DOTS * 6, DOTS * 3), (v) => v / 127),
    tone: Float32Array.from(new Uint8Array(buffer, DOTS * 9, DOTS), (v) => v / 255),
    part: Float32Array.from(new Uint8Array(buffer, DOTS * 10, DOTS)),
    rand: Float32Array.from({ length: DOTS }, Math.random),
  };
}

const DOT_VERT = /* glsl */ `
attribute vec3 aNormal; attribute float aRand; attribute float aPart; attribute float aTone;
uniform float uTime, uAssemble, uSize, uGlint, uShine, uRingRadius, uGlasses, uScatter, uWaveAge;
uniform vec2 uHead, uWave; uniform vec3 uLight, uRingCenter, uInk, uBlue, uCream;
varying vec3 vColor; varying float vAlpha;
vec3 turn(vec3 v, float a, float b) {
  v.yz = vec2(cos(b) * v.y - sin(b) * v.z, sin(b) * v.y + cos(b) * v.z);
  v.xz = vec2(cos(a) * v.x + sin(a) * v.z, cos(a) * v.z - sin(a) * v.x);
  return v;
}
void main() {
  float glass = step(2.5, aPart), lens = step(3.5, aPart);
  float head = smoothstep(-2., -1.1, position.y);
  float a = uHead.x * (.2 + .8 * head), b = uHead.y * head;
  vec3 pivot = vec3(0., -1.4, -.3);
  vec3 home = turn(position - pivot, a, b) + pivot;
  vec3 n = turn(aNormal, a, b);
  home += n * sin(uTime * 1.4 + aRand * 60.) * .005;

  float r2 = fract(sin(aRand * 91.7) * 43758.5453), r3 = fract(sin(aRand * 47.3) * 24634.6345);
  float t = clamp((uAssemble - aRand * .45) / .55, 0., 1.);
  float e = t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
  float ring = aRand * 6.2831853, rad = uRingRadius * (1. + (r2 - .5) * .06);
  vec3 from = uRingCenter + vec3(cos(ring), sin(ring), 0.) * rad;
  vec3 pos = mix(from, home, e)
    + vec3(sin(aRand * 40. + uTime * .3), cos(aRand * 31.), .9 + r2 * 1.4) * sin(e * 3.14159265) * .45;

  // Glasses: their dots drop in one by one.
  float g = smoothstep(0., 1., clamp(uGlasses * 1.6 - r2 * .6, 0., 1.));
  pos += glass * (1. - g) * vec3((r3 - .5) * 2.4, 1.2 + r2 * 1.6, 1. + r3);

  // A click sends a ring through the dots.
  vec2 off = home.xy - uWave;
  float far = length(off), wave = exp(-pow((far - uWaveAge * 3.4) * 2.6, 2.)) * exp(-uWaveAge * .9);
  pos += (vec3(off / max(far, .05), 0.) * .34 + n * .3) * wave * (.5 + r2);

  // Scrolling away lets the dots drift apart.
  float s = uScatter * uScatter;
  pos += vec3((r2 - .5) * 5., .6 + r3 * 3.4, (aRand - .3) * 4.) * s * (.4 + r3);

  vec3 toLight = uLight - home;
  float lit = max(dot(n, normalize(toLight)), 0.) / (1. + dot(toLight, toLight) * .3);
  float key = max(dot(n, normalize(vec3(-.5, .5, .8))), 0.);
  // Tone carries the likeness, so the light only tints it.
  float l = aTone * (.92 + key * .2 + lit * .85);
  l *= mix(mix(.3, 1., smoothstep(.02, .42, (mat3(viewMatrix) * n).z)), 1., glass);
  l *= mix(1., .55, lens) * (.88 + r2 * .24);
  float glint = (1. - smoothstep(0., .09, abs(position.x - uGlint))) * glass;
  l += glint * 1.2 + wave * .9;
  float band = home.y - home.x * .5 - uShine;
  float shine = exp(-band * band * 4.);
  l += shine * aTone * 1.2;

  vColor = mix(uInk, uCream, clamp(shine * .6 + lit, 0., 1.));
  vColor = mix(vColor, uBlue, max(lens * .7, glint * .7)) * l;
  vAlpha = mix(.75, 1., e) * mix(1., g, glass) * (1. - s * .85);
  vec4 mv = viewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (.82 + r2 * .36) * (1. + shine * .5 + wave * .7) / -mv.z;
}`;
const DOT_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - .5; float r = dot(c, c);
  if (r > .25) discard;
  gl_FragColor = vec4(vColor * exp(-16. * r) * vAlpha, 1.);
}`;
const LIGHT_VERT = /* glsl */ `
uniform vec3 uLight; uniform float uSize, uOn;
void main() {
  vec4 mv = viewMatrix * vec4(uLight, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uOn / -mv.z;
}`;
const LIGHT_FRAG = /* glsl */ `
uniform vec3 uCream; uniform float uOn;
void main() {
  float r = 2. * length(gl_PointCoord - .5);
  if (r > 1.) discard;
  float a = (1. - smoothstep(.08, .14, r)) + exp(-4. * r) * .45 * (1. - r) + exp(-12. * r) * .7;
  gl_FragColor = vec4(uCream * a * uOn, 1.);
}`;
const DUST_VERT = /* glsl */ `
attribute float aRand; uniform float uTime, uSize, uOn; varying float vB;
void main() {
  vec3 p = position;
  p.y = mod(p.y + 6. + uTime * (.03 + aRand * .05), 12.) - 6.;
  p.x += sin(uTime * .2 + aRand * 40.) * .15;
  vB = (.1 + aRand * .18) * uOn;
  vec4 mv = viewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (.5 + aRand) / -mv.z;
}`;
const DUST_FRAG = /* glsl */ `
uniform vec3 uInk; varying float vB;
void main() {
  vec2 c = gl_PointCoord - .5; float r = dot(c, c);
  if (r > .25) discard;
  gl_FragColor = vec4(uInk * vB * exp(-16. * r), 1.);
}`;

export function mount(root: HTMLElement, url: string) {
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const stage = $<HTMLElement>("[data-stage]");
  const loader = $<HTMLElement>("[data-loader]");
  const counter = $<HTMLElement>("[data-counter]");
  const label = $<HTMLElement>("[data-label]");
  const ticks = Array.from(root.querySelectorAll<SVGCircleElement>("circle"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abort = new AbortController();
  const { signal } = abort;
  const undo: (() => void)[] = [];

  const progress = (v: number) => {
    const n = Math.round(v * 100);
    counter.textContent = String(n).padStart(3, "0");
    loader.setAttribute("aria-valuenow", String(n));
    ticks.forEach((c, i) => c.toggleAttribute("data-on", i / RING < v));
  };
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  async function run() {
    const dots = await download(url, signal, progress);
    if (signal.aborted) return;

    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    undo.push(() => {
      renderer.dispose();
      renderer.domElement.remove();
    });
    renderer.setClearColor(0x0f110d, 1);
    stage.append(renderer.domElement);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const scene = new THREE.Scene();

    const u = {
      uTime: { value: 0 },
      uAssemble: { value: reduced ? 1 : 0 },
      uSize: { value: 22 },
      uGlint: { value: -9 },
      uShine: { value: 99 },
      uHead: { value: new THREE.Vector2() },
      uGlasses: { value: 0 },
      uScatter: { value: 0 },
      uWave: { value: new THREE.Vector2() },
      uWaveAge: { value: 9 },
      uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) },
      uRingCenter: { value: new THREE.Vector3(0, TARGET_Y, 0) },
      uRingRadius: { value: 1 },
      uInk: { value: rgb(0xc9d4b8) },
      uBlue: { value: rgb(0x7fa8a3) },
      uCream: { value: rgb(0xf0e5c8) },
    };
    const light = { uLight: u.uLight, uCream: u.uCream, uSize: { value: 240 }, uOn: { value: reduced ? 1 : 0 } };
    const dust = { uTime: u.uTime, uInk: u.uInk, uSize: { value: 22 }, uOn: { value: reduced ? 1 : 0 } };
    const points = (attrs: Record<string, [Float32Array, number]>, uniforms: any, vertexShader: string, fragmentShader: string) => {
      const geometry = new THREE.BufferGeometry();
      for (const [k, [array, size]] of Object.entries(attrs)) geometry.setAttribute(k, new THREE.BufferAttribute(array, size));
      const material = new THREE.ShaderMaterial({
        uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      });
      const object = new THREE.Points(geometry, material);
      object.frustumCulled = false;
      scene.add(object);
      undo.push(() => {
        geometry.dispose();
        material.dispose();
      });
    };
    const motes = new Float32Array(900 * 3).map((_, i) => [Math.random() * 18 - 9, Math.random() * 12 - 6, Math.random() * 8 - 6][i % 3]);
    points({ position: [motes, 3], aRand: [new Float32Array(900).map(Math.random), 1] }, dust, DUST_VERT, DUST_FRAG);
    points(
      { position: [dots.pos, 3], aNormal: [dots.nor, 3], aRand: [dots.rand, 1], aPart: [dots.part, 1], aTone: [dots.tone, 1] },
      u, DOT_VERT, DOT_FRAG,
    );
    points({ position: [new Float32Array(3), 3] }, light, LIGHT_VERT, LIGHT_FRAG);

    let distance = 9;
    const draw = () => renderer.render(scene, camera);
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = stage;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      distance = Math.max(2.35 / TAN15, 1.7 / (TAN15 * camera.aspect));
      camera.position.set(0, TARGET_Y, distance);
      camera.lookAt(0, TARGET_Y, 0);
      camera.updateProjectionMatrix();
      u.uRingRadius.value = (92 * 2 * distance * TAN15) / h;
      u.uSize.value = 17 * dpr;
      light.uSize.value = 240 * dpr;
      dust.uSize.value = 22 * dpr;
      draw();
    };
    const ro = new ResizeObserver(resize);

    // Pointer: the light follows it on the plane z = 2.6 and the head looks that way.
    let pointer: { x: number; y: number } | null = null;
    let release = 0;
    const move = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      if (e.clientY > r.bottom) return void (pointer = null);
      pointer = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 };
      clearTimeout(release);
      if (e.pointerType === "touch") release = window.setTimeout(() => (pointer = null), 1500);
    };
    addEventListener("pointermove", move, { signal });
    addEventListener("pointerdown", move, { signal });
    stage.addEventListener("click", (e) => {
      if (reduced) return;
      const r = stage.getBoundingClientRect();
      const reach = distance * TAN15;
      u.uWave.value.set((((e.clientX - r.left) / r.width) * 2 - 1) * reach * camera.aspect, TARGET_Y + (1 - ((e.clientY - r.top) / r.height) * 2) * reach);
      u.uWaveAge.value = 0;
    }, { signal });
    let glasses = false;
    const button = $<HTMLButtonElement>("[data-glasses]");
    button.addEventListener("click", () => {
      glasses = !glasses;
      button.setAttribute("aria-pressed", String(glasses));
      button.textContent = glasses ? "Take off the glasses" : "Put on the glasses";
      if (reduced) {
        u.uGlasses.value = +glasses;
        draw();
      }
    }, { signal });
    document.documentElement.addEventListener("pointerleave", () => (pointer = null), { signal });
    undo.push(() => clearTimeout(release));

    progress(1);
    if (!reduced) await pause(380);
    if (signal.aborted) return;

    let t = 0;
    const head = { x: 0, y: 0 };
    const step = (dt: number) => {
      t += dt;
      const ease = (rate: number) => 1 - Math.exp(-dt * rate);
      const reach = (distance - LIGHT_Z) * TAN15;
      const goal = pointer
        ? [pointer.x * reach * camera.aspect, TARGET_Y + pointer.y * reach]
        : reduced
          ? [-1.4, 1.2]
          : [1.9 * Math.sin(0.45 * t), 0.5 + 0.8 * Math.cos(0.33 * t)];
      const k = reduced ? 1 : ease(5);
      const L = u.uLight.value;
      L.set(L.x + (goal[0] - L.x) * k, L.y + (goal[1] - L.y) * k, L.z + (LIGHT_Z - L.z) * k);
      if (reduced) {
        root.dataset.phase = "ready";
        return;
      }
      u.uTime.value = t;
      u.uAssemble.value = Math.min(1, t / 2.6);
      u.uWaveAge.value += dt;
      u.uGlasses.value += Math.sign(+glasses - u.uGlasses.value) * Math.min(dt / 0.9, Math.abs(+glasses - u.uGlasses.value));
      u.uScatter.value = Math.min(1, Math.max(0, scrollY / root.clientHeight));
      const look = pointer ? [0.21 * pointer.x, 0.1 * pointer.y] : [0.17 * Math.sin(0.45 * t), 0.06 * Math.cos(0.33 * t)];
      head.x += (look[0] - head.x) * ease(pointer ? 3 : 1.5);
      head.y += (look[1] - head.y) * ease(pointer ? 3 : 1.5);
      u.uHead.value.set(head.x, -head.y);
      light.uOn.value += (Math.min(1, 1.6 * u.uAssemble.value) - light.uOn.value) * ease(4);
      dust.uOn.value += (1 - dust.uOn.value) * ease(0.8);
      if (u.uAssemble.value > 0.55) root.dataset.phase = "ready";
      const s = (t - 2.34) / 2.2;
      u.uShine.value = s >= 0 && s <= 1 ? 2.8 - (1 - (1 - s) ** 2) * 7.4 : 99;
      const c = (t - 4.6) % 4.2;
      const [x0, x1] = [-1.2, 1.2];
      u.uGlint.value = t >= 4.6 && c < 0.9 ? x0 + (x1 - x0) * (c / 0.9) : -9;
    };

    // Only draw while the hero is on screen.
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      step(Math.min(0.05, (now - last) / 1000));
      last = now;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    });
    undo.push(() => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(frame);
    });
    ro.observe(stage);
    io.observe(root);
  }

  run().catch((error) => {
    if (signal.aborted) return;
    console.warn("Hero portrait:", error);
    counter.textContent = "Could not load";
    label.textContent = "Refresh to try again";
    root.dataset.phase = "failed";
  });

  return () => {
    abort.abort();
    undo.forEach((f) => f());
  };
}
