import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

// A head-and-shoulders bust drawn from exactly 66,000 dots.
export const DOTS = 66000;
const CANDIDATES = DOTS * 5;
const RING = 96;
const TAN15 = Math.tan(Math.PI / 12);
const TARGET_Y = -0.15;
const LIGHT_Z = 2.6;
const [BUST, LEAF, FRAME, LENS] = [1, 2, 3, 4];

const rgb = (hex: number) =>
  new THREE.Vector3((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

async function download(url: string, signal: AbortSignal, onProgress: (p: number) => void) {
  const res = await fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error(`Model ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    onProgress(total ? Math.min(0.99, got / total) : Math.min(0.95, got / 1.5e6));
  }
  return new Blob(parts as BlobPart[]).arrayBuffer();
}

type Dots = { pos: Float32Array; nor: Float32Array; rand: Float32Array; part: Float32Array; shade: Float32Array; glint: [number, number] };

// Let taps and scrolling through between chunks, so slow phones don't freeze.
const breathe = () => new Promise((r) => setTimeout(r));

export async function buildDots(mesh: any): Promise<Dots> {
  const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
  const cp = new Float32Array(CANDIDATES * 3);
  const cn = new Float32Array(CANDIDATES * 3);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < CANDIDATES; i++) {
    if (i % 20000 === 0) await breathe();
    sampler.sample(p, n);
    n.normalize();
    cp.set([p.x, p.y, p.z], i * 3);
    cn.set([n.x, n.y, n.z], i * 3);
  }

  await breathe();

  // Visor: read the face's height, then lay a curved band just in front of it.
  const W = 0.215;
  const CLEAR = 0.028;
  const NX = 65;
  const NY = 26;
  const cell = (x: number, y: number) => {
    const ix = Math.round((x + 0.32) / 0.01);
    const iy = Math.round((y - 0.2) / 0.01);
    return ix < 0 || iy < 0 || ix >= NX || iy >= NY ? -1 : iy * NX + ix;
  };
  const raw = new Float32Array(NX * NY).fill(-Infinity);
  for (let i = 0; i < CANDIDATES; i++) {
    if (cn[i * 3 + 2] < 0.2) continue;
    const c = cell(cp[i * 3], cp[i * 3 + 1]);
    if (c >= 0) raw[c] = Math.max(raw[c], cp[i * 3 + 2]);
  }
  const height = (x: number, y: number) => {
    let h = -Infinity;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const c = cell(x + a * 0.01, y + b * 0.01);
        if (c >= 0) h = Math.max(h, raw[c]);
      }
    return h;
  };
  const top = (x: number) => 0.378 - 0.022 * (x / W) ** 2;
  const low = (x: number) => 0.282 + 0.032 * Math.exp(-((x / 0.034) ** 2)) + 0.026 * (x / W) ** 4;
  let front = -Infinity;
  for (let x = -0.06; x <= 0.0601; x += 0.01)
    for (let y = 0.3; y <= 0.3601; y += 0.01) front = Math.max(front, height(x, y));
  front += CLEAR;
  let wrap = Infinity;
  for (let x = -W; x <= W + 1e-6; x += 0.01) {
    if (Math.abs(x) < 0.05) continue;
    let need = -Infinity;
    for (let y = low(x); y <= top(x); y += 0.005) need = Math.max(need, height(x, y));
    if (Number.isFinite(need)) wrap = Math.min(wrap, (front - need - 0.7 * CLEAR) / (x * x));
  }
  if (!Number.isFinite(wrap)) wrap = 2.4;
  const visor: number[] = [];
  const add = (x: number, y: number, z: number, nx: number, nz: number, part: number) => {
    const j = () => (Math.random() - 0.5) * 0.003;
    const l = Math.hypot(nx, nz);
    visor.push(x + j(), y + j(), z + j(), nx / l, 0, nz / l, part);
  };
  const onBand = (x: number, y: number, lift: number, part: number) =>
    add(x, y, front - wrap * x * x + lift, 2 * wrap * x, 1, part);
  const across = () => (Math.random() * 2 - 1) * W;
  const between = (x: number) => low(x) + Math.random() * (top(x) - low(x));
  for (let i = 0; i < 950; i++) {
    const x = across();
    onBand(x, top(x) - Math.random() ** 2 * 0.016, 0.004, FRAME);
  }
  for (let i = 0; i < 380; i++) {
    const x = across();
    onBand(x, low(x), 0.002, FRAME);
  }
  for (const x of [-W, W]) for (let i = 0; i < 70; i++) onBand(x, between(x), 0, FRAME);
  for (let i = 0; i < 1500; i++) {
    const x = across();
    onBand(x, between(x), 0, LENS);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 70; i++) {
      const k = Math.random();
      add(s * (W + 0.03 * k), top(W) - 0.008, front - wrap * W * W - 0.15 * k, s, 0.2, FRAME);
    }
  const nVisor = visor.length / 7;

  await breathe();

  // Even out the density: at most `cap` dots per small cube, leaves exempt.
  const leaves: number[] = [];
  const body: number[] = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const x = cp[i * 3];
    const y = cp[i * 3 + 1];
    const z = cp[i * 3 + 2];
    const leaf = x > 0.13 && y > 0.6 && (x - 0.02) ** 2 + (z + 0.06) ** 2 > 0.035;
    (leaf ? leaves : body).push(i);
  }
  leaves.length = Math.floor(leaves.length * 0.6);
  const need = DOTS - nVisor - leaves.length;
  const vox = (i: number) =>
    Math.floor((cp[i * 3] + 2) / 0.022) + 400 * (Math.floor((cp[i * 3 + 1] + 2) / 0.022) + 400 * Math.floor((cp[i * 3 + 2] + 2) / 0.022));
  const counts = new Map<number, number>();
  for (const i of body) counts.set(vox(i), (counts.get(vox(i)) ?? 0) + 1);
  const enough = Math.min(1.8 * need, body.length);
  let cap = 0;
  for (let sum = 0; sum < enough; ) {
    cap++;
    sum = 0;
    counts.forEach((c) => (sum += Math.min(c, cap)));
  }
  counts.clear();
  const kept = body.filter((i) => {
    const c = counts.get(vox(i)) ?? 0;
    counts.set(vox(i), c + 1);
    return c < cap;
  });
  for (let i = kept.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kept[i], kept[j]] = [kept[j], kept[i]];
  }
  kept.length = need;

  await breathe();

  const pos = new Float32Array(DOTS * 3);
  const nor = new Float32Array(DOTS * 3);
  const rand = new Float32Array(DOTS).map(() => Math.random());
  const part = new Float32Array(DOTS);
  const shade = new Float32Array(DOTS * 2);
  let d = 0;
  for (const [list, kind] of [[kept, BUST], [leaves, LEAF]] as const)
    for (const i of list) {
      pos.set(cp.subarray(i * 3, i * 3 + 3), d * 3);
      nor.set(cn.subarray(i * 3, i * 3 + 3), d * 3);
      part[d++] = kind;
    }
  const surface = d;
  for (let i = 0; i < nVisor; i++, d++) {
    pos.set(visor.slice(i * 7, i * 7 + 3), d * 3);
    nor.set(visor.slice(i * 7 + 3, i * 7 + 6), d * 3);
    part[d] = visor[i * 7 + 6];
  }
  if (d !== DOTS) throw new Error(`Expected ${DOTS} dots, built ${d}`);

  await breathe();

  // Folds and thin strands: compare each dot with its neighbours on the surface.
  const R = 0.03;
  const half = CANDIDATES / 2;
  const G = 72;
  const g = (v: number) => Math.floor((v + 1.05) / R);
  const start = new Uint32Array(G * G * G + 1);
  const key = new Uint32Array(half);
  for (let i = 0; i < half; i++) {
    key[i] = g(cp[i * 3]) + G * (g(cp[i * 3 + 1]) + G * g(cp[i * 3 + 2]));
    start[key[i] + 1]++;
  }
  for (let i = 0; i < G * G * G; i++) start[i + 1] += start[i];
  const fill = start.slice();
  const order = new Uint32Array(half);
  for (let i = 0; i < half; i++) order[fill[key[i]]++] = i;
  const ridge = new Float32Array(surface);
  const near = new Float32Array(surface);
  for (let i = 0; i < surface; i++) {
    if (i % 6000 === 0) await breathe();
    const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    let [sx, sy, sz, c] = [0, 0, 0, 0];
    for (let kz = g(z) - 1; kz <= g(z) + 1; kz++)
      for (let ky = g(y) - 1; ky <= g(y) + 1; ky++) {
        const row = G * (ky + G * kz) + g(x);
        for (let o = start[row - 1]; o < start[row + 2]; o++) {
          const k = order[o] * 3;
          const dx = cp[k] - x;
          const dy = cp[k + 1] - y;
          const dz = cp[k + 2] - z;
          if (dx * dx + dy * dy + dz * dz > R * R) continue;
          sx += dx;
          sy += dy;
          sz += dz;
          c++;
        }
      }
    near[i] = c;
    if (c) ridge[i] = -(sx * nor[i * 3] + sy * nor[i * 3 + 1] + sz * nor[i * 3 + 2]) / c / R;
  }
  await breathe();
  const p90 = ridge.map(Math.abs).sort()[Math.floor(surface * 0.9)] || 1;
  const median = near.slice().sort()[surface >> 1] || 1;
  for (let i = 0; i < surface; i++) {
    shade[i * 2] = clamp(ridge[i] / p90, -1, 1);
    shade[i * 2 + 1] = clamp(1 - near[i] / (0.55 * median));
  }

  const glint: [number, number] = [Infinity, -Infinity];
  for (let i = 0; i < DOTS; i++) {
    pos[i * 3] *= 2.8;
    pos[i * 3 + 1] = pos[i * 3 + 1] * 2.8 - 0.68;
    pos[i * 3 + 2] *= 2.8;
    if (part[i] === BUST) continue;
    glint[0] = Math.min(glint[0], pos[i * 3]);
    glint[1] = Math.max(glint[1], pos[i * 3]);
  }
  geo.dispose();
  return { pos, nor, rand, part, shade, glint };
}

const BUST_VERT = /* glsl */ `
attribute vec3 aNormal; attribute float aRand; attribute float aPart; attribute vec2 aShade;
uniform float uTime, uAssemble, uSize, uGlint, uShine, uRingRadius;
uniform vec2 uHead; uniform vec3 uLight, uRingCenter, uInk, uBlue, uCream;
varying vec3 vColor; varying float vAlpha;
vec3 turn(vec3 v, float a, float b) {
  v.yz = vec2(cos(b) * v.y - sin(b) * v.z, sin(b) * v.y + cos(b) * v.z);
  v.xz = vec2(cos(a) * v.x + sin(a) * v.z, cos(a) * v.z - sin(a) * v.x);
  return v;
}
void main() {
  float leaf = step(1.5, aPart) - step(2.5, aPart), visor = step(2.5, aPart), lens = step(3.5, aPart);
  float head = smoothstep(-1.3, -.6, position.y);
  float a = uHead.x * (.25 + .75 * head), b = uHead.y * head;
  vec3 pivot = vec3(0., -1., 0.);
  vec3 home = turn(position - pivot, a, b) + pivot;
  vec3 n = turn(aNormal, a, b);
  home += n * sin(uTime * 1.4 + aRand * 60.) * .006;

  float r2 = fract(sin(aRand * 91.7) * 43758.5453);
  float t = clamp((uAssemble - aRand * .45) / .55, 0., 1.);
  float e = t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
  float ring = aRand * 6.2831853, rad = uRingRadius * (1. + (r2 - .5) * .06);
  vec3 from = uRingCenter + vec3(cos(ring), sin(ring), 0.) * rad;
  vec3 pos = mix(from, home, e)
    + vec3(sin(aRand * 40. + uTime * .3), cos(aRand * 31.), .9 + r2 * 1.4) * sin(e * 3.14159265) * .45;

  vec3 toLight = uLight - home;
  float lit = max(dot(n, normalize(toLight)), 0.) / (1. + dot(toLight, toLight) * .32);
  float key = max(dot(n, normalize(vec3(-.5, .6, .7))), 0.);
  float facing = (mat3(viewMatrix) * n).z;
  float rim = pow(1. - abs(facing), 3.);
  float l = .3 + key * .22 + lit * 1.5 + rim * .14;
  l *= mix(.55, 1., smoothstep(-.3, .25, facing));
  l *= 1. + aShade.x * (aShade.x > 0. ? .7 : .5);
  l += aShade.y * (.26 + key * .3);
  l *= mix(1., .9, leaf) * mix(1., .78, visor) * mix(1., .7, lens) * (.7 + r2 * .5);
  float glint = (1. - smoothstep(0., .09, abs(position.x - uGlint))) * max(leaf, visor);
  l += glint * 1.2;
  float band = home.y - home.x * .5 - uShine;
  float shine = exp(-band * band * 4.);
  l += shine * 1.3;

  vColor = mix(uInk, uCream, shine * .6);
  vColor = mix(vColor, uBlue, lens * .6);
  vColor = mix(vColor, uBlue, glint * .7) * l;
  vAlpha = mix(.75, 1., e);
  vec4 mv = viewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (.45 + r2 * r2 * 1.3) * (1. + shine * .6) / -mv.z;
}`;
const BUST_FRAG = /* glsl */ `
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

export function mount(root: HTMLElement, modelUrl: string) {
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
    const buffer = await download(modelUrl, signal, progress);
    const gltf = await new GLTFLoader().parseAsync(buffer, "");
    if (signal.aborted) return;
    let mesh: any;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o: any) => (mesh ??= o.isMesh ? o : undefined));
    if (!mesh) throw new Error("No mesh in the model");
    const dots = await buildDots(mesh);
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
      uSize: { value: 26 },
      uGlint: { value: -9 },
      uShine: { value: 99 },
      uHead: { value: new THREE.Vector2() },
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
      { position: [dots.pos, 3], aNormal: [dots.nor, 3], aRand: [dots.rand, 1], aPart: [dots.part, 1], aShade: [dots.shade, 2] },
      u, BUST_VERT, BUST_FRAG,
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
      u.uSize.value = 26 * dpr;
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
      const look = pointer ? [0.5 * pointer.x, 0.18 * pointer.y] : [0.35 * Math.sin(0.45 * t), 0.12 * Math.cos(0.33 * t)];
      head.x += (look[0] - head.x) * ease(pointer ? 3 : 1.5);
      head.y += (look[1] - head.y) * ease(pointer ? 3 : 1.5);
      u.uHead.value.set(head.x, -head.y);
      light.uOn.value += (Math.min(1, 1.6 * u.uAssemble.value) - light.uOn.value) * ease(4);
      dust.uOn.value += (1 - dust.uOn.value) * ease(0.8);
      if (u.uAssemble.value > 0.55) root.dataset.phase = "ready";
      const s = (t - 2.34) / 2.2;
      u.uShine.value = s >= 0 && s <= 1 ? 2.8 - (1 - (1 - s) ** 2) * 7.4 : 99;
      const c = (t - 4.6) % 4.2;
      const [x0, x1] = [dots.glint[0] - 0.15, dots.glint[1] + 0.15];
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
    console.warn("Hero model:", error);
    counter.textContent = "Could not load";
    label.textContent = "Refresh to try again";
    root.dataset.phase = "failed";
  });

  return () => {
    abort.abort();
    undo.forEach((f) => f());
  };
}
