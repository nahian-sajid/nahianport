// Approximate radix-4 Booth multiplier, signed 8 x 8 bits. The lowest `cut` columns of every
// partial product are dropped and replaced with a fixed 1000..., which is 10000 when cut is 5.
export function multiply(a: number, b: number, cut: number) {
  const bits = (b & 0xff) << 1;
  const keep = ~((1 << cut) - 1);
  let sum = 0;
  for (let i = 0; i < 8; i += 2) {
    const d = ((bits >> i) & 1) + ((bits >> (i + 1)) & 1) - 2 * ((bits >> (i + 2)) & 1);
    sum += ((d * a) << i) & keep;
  }
  const low = cut ? 1 << (cut - 1) : 0;
  return ((sum | low) << 16) >> 16;
}

/** Every product for one cut, indexed by (a + 128) * 256 + (b + 128). */
export function table(cut: number) {
  const out = new Int16Array(65536);
  let worst = 0;
  for (let a = -128; a < 128; a++)
    for (let b = -128; b < 128; b++) {
      const p = multiply(a, b, cut);
      out[(a + 128) * 256 + b + 128] = p;
      worst = Math.max(worst, Math.abs(p - a * b));
    }
  return { out, worst };
}
