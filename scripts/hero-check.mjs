// node scripts/hero-check.mjs : builds the hero's dots from the real model and checks them.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { buildDots, DOTS } from "../src/app/hero/bust.ts";

const file = readFileSync(new URL("../public/hero/bust.glb", import.meta.url));
const { scene } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), "");
scene.updateMatrixWorld(true);
let mesh;
scene.traverse((o) => (mesh ??= o.isMesh ? o : undefined));
const t = performance.now();
const d = await buildDots(mesh);
const ms = Math.round(performance.now() - t);
const count = (k) => d.part.filter((p) => p === k).length;

assert.equal(DOTS, 66000);
assert.equal(d.pos.length, DOTS * 3);
for (const k of ["pos", "nor", "rand", "shade"]) assert(d[k].every(Number.isFinite), `${k} has a bad number`);
assert.equal(count(3), 950 + 380 + 140 + 140, "visor frame");
assert.equal(count(4), 1500, "visor lens");
assert(count(2) > 500, "leaves");
assert(d.shade.some((v) => v !== 0), "shading");
assert(d.glint[0] < -0.5 && d.glint[1] > 0.5, "glint range");
console.log(`ok: ${DOTS} dots (${count(1)} bust, ${count(2)} leaves, ${count(3) + count(4)} visor) in ${ms} ms`);
