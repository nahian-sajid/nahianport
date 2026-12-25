// node scripts/hero-check.mjs : checks the hero's portrait file (needs Node 24).
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { DOTS, parseDots } from "../src/app/hero/portrait.ts";

const file = readFileSync(new URL("../public/hero/nahian.bin", import.meta.url));
const d = parseDots(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
const count = (k) => d.part.filter((p) => p === k).length;
assert.equal(DOTS, 66000);
for (const k of ["pos", "nor", "tone"]) assert(d[k].every(Number.isFinite), `${k} has a bad number`);
assert(d.pos.every((v) => Math.abs(v) < 4), "a dot is far outside the frame");
assert.equal(count(4), 1500, "lens dots");
assert(count(3) > 1500, "frame dots");
console.log(`ok: ${DOTS} dots (${count(1)} portrait, ${count(3) + count(4)} glasses)`);
