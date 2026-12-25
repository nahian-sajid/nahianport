"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { table } from "@/lib/booth";

const N = 360;
const FILTERS = {
  Edges: { k: [-16, -16, -16, -16, 127, -16, -16, -16, -16], out: (s: number) => Math.abs(s) / 14 },
  Sharpen: { k: [0, -16, 0, -16, 96, -16, 0, -16, 0], out: (s: number) => s / 16 },
  Blur: { k: [8, 16, 8, 16, 32, 16, 8, 16, 8], out: (s: number) => s / 64 },
};
type Name = keyof typeof FILTERS;

function filter(img: Uint8Array, name: Name, mul: Int16Array) {
  const { k, out } = FILTERS[name];
  const res = new Uint8ClampedArray(N * N);
  for (let y = 1; y < N - 1; y++)
    for (let x = 1; x < N - 1; x++) {
      let s = 0;
      for (let i = 0; i < 9; i++) s += mul[(img[(y + ((i / 3) | 0) - 1) * N + x + (i % 3) - 1] + 128) * 256 + k[i] + 128];
      res[y * N + x] = out(s);
    }
  return res;
}

export default function Lab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<Uint8Array>();
  const [cut, setCut] = useState(5);
  const [name, setName] = useState<Name>("Edges");
  const [split, setSplit] = useState(50);

  useEffect(() => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = N;
      const g = c.getContext("2d")!;
      g.drawImage(i, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data;
      setImg(Uint8Array.from({ length: N * N }, (_, p) => d[p * 4] >> 1));
    };
    i.src = "/media/board.png";
  }, []);

  const exact = useMemo(() => img && filter(img, name, table(0).out), [img, name]);
  const chip = useMemo(() => {
    const t = table(cut);
    return { worst: t.worst, px: img && filter(img, name, t.out) };
  }, [img, name, cut]);
  const off = useMemo(() => {
    if (!exact || !chip.px) return 0;
    let s = 0;
    for (let i = 0; i < exact.length; i++) s += Math.abs(exact[i] - chip.px[i]);
    return (s / exact.length / 255) * 100;
  }, [exact, chip]);

  useEffect(() => {
    if (!exact || !chip.px) return;
    const g = canvas.current!.getContext("2d")!;
    const d = g.createImageData(N, N);
    const edge = (split / 100) * N;
    for (let p = 0; p < N * N; p++) {
      const left = p % N < edge;
      const v = (left ? exact : chip.px)[p] / 255;
      d.data.set([24 + v * 216, 27 + v * 202, 22 + v * 178, 255], p * 4);
    }
    g.putImageData(d, 0, 0);
  }, [exact, chip, split]);

  return (
    <div className="demo lab">
      <div className="lab__view" style={{ "--split": `${split}%` } as React.CSSProperties}>
        <canvas ref={canvas} width={N} height={N} role="img" aria-label={`A photo of a circuit board after a ${name.toLowerCase()} filter. Exact on the left, approximate on the right.`} />
        <span className="lab__tag">Exact</span>
        <span className="lab__tag lab__tag--right">Our chip</span>
        <i aria-hidden="true" />
        <input type="range" min="0" max="100" value={split} onChange={(e) => setSplit(+e.target.value)} aria-label="Slide between the exact and approximate picture" />
      </div>
      <div className="lab__side">
        <div className="lab__filters" role="group" aria-label="Filter">
          {(Object.keys(FILTERS) as Name[]).map((n) => <button key={n} type="button" aria-pressed={n === name} onClick={() => setName(n)}>{n}</button>)}
        </div>
        <label className="lab__cut">
          <span>Columns removed <b>{cut}</b></span>
          <input type="range" min="0" max="11" value={cut} onChange={(e) => setCut(+e.target.value)} />
        </label>
        <div className="lab__cols" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => <span key={i} data-off={15 - i < cut || undefined} />)}
        </div>
        <dl>
          <div><dt>Picture is off by</dt><dd>{off < 0.05 ? "0" : off.toFixed(1)}%</dd></div>
          <div><dt>Worst single multiply</dt><dd>{chip.worst.toLocaleString("en-CA")}</dd></div>
        </dl>
        <p>{cut === 5 ? "Five is what we built. It made the chip 12% smaller and cut its power by 11%." : cut < 5 ? "Closer to exact, but less hardware saved." : cut < 9 ? "More hardware saved, and the picture starts to show it." : "Now it's just broken."}</p>
      </div>
    </div>
  );
}
