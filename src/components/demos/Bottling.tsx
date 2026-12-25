"use client";

import { useEffect, useRef, useState } from "react";

const STATES = ["Move", "Fill", "Inspect", "Pick"] as const;
type State = (typeof STATES)[number] | "Fault";
type Bottle = { x: number; fill: number; bad: boolean; out: number };
const FAULTS = ["Guard open", "Sensor blocked", "Heartbeat lost"] as const;
const FILL = 300;
const CAMERA = 520;
const ARM = 740;

export default function Bottling() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const faults = useRef([false, false, false]);
  const latched = useRef(0);
  const reset = useRef(false);
  const [ui, setUi] = useState({ state: "Move" as State, code: 0, on: [false, false, false], good: 0, bad: 0 });

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let bottles: Bottle[] = [{ x: 80, fill: 0, bad: false, out: 0 }];
    let state: State = "Move";
    let resume: State = "Move";
    let [t, moved, good, bad, watchdog, belt] = [0, 0, 0, 0, 0, 0];
    let shown = "";
    const GAP = 220;

    const step = (dt: number) => {
      const f = faults.current;
      watchdog = f[2] ? watchdog + dt : 0;
      const code = +f[0] | (+(f[1] && state === "Move") << 1) | (+(watchdog > 1) << 2);
      latched.current |= code;
      if (latched.current && state !== "Fault") [resume, state] = [state, "Fault"];
      if (state === "Fault") {
        if (reset.current && !f.some(Boolean)) [latched.current, state] = [0, resume];
        reset.current = false;
        return;
      }
      reset.current = false;
      t += dt;
      if (state === "Move") {
        const d = Math.min(200 * dt, GAP - moved);
        moved += d;
        belt += d;
        bottles.forEach((b) => (b.x += d));
        if (moved >= GAP) [state, t, moved] = ["Fill", 0, 0];
      } else if (state === "Fill") {
        const b = bottles.find((q) => Math.abs(q.x - FILL) < 5);
        if (b) b.fill = Math.min(b.bad ? 0.45 : 0.86, b.fill + dt * 0.8);
        if (t > 1.2) [state, t] = ["Inspect", 0];
      } else if (state === "Inspect") {
        if (t > 0.7) [state, t] = ["Pick", 0];
      } else if (state === "Pick") {
        const b = bottles.find((q) => Math.abs(q.x - ARM) < 5);
        if (b) b.out = Math.min(1, t / 1.1);
        if (!b || t > 1.2) {
          if (b) b.bad ? bad++ : good++;
          bottles = bottles.filter((q) => q !== b);
          bottles.push({ x: 80, fill: 0, bad: Math.random() < 0.28, out: 0 });
          [state, t] = ["Move", 0];
        }
      }
    };

    const bottle = (b: Bottle) => {
      const lift = Math.sin(b.out * Math.PI) * 60;
      const x = b.x + b.out * 110;
      const y = 250 - lift + (b.out > 0 && b.bad ? b.out * 95 : 0);
      g.strokeStyle = "#ffffff";
      g.lineWidth = 3;
      const shape = () => { g.beginPath(); g.moveTo(x - 9, y - 104); g.lineTo(x - 9, y - 84); g.quadraticCurveTo(x - 24, y - 76, x - 24, y - 60); g.lineTo(x - 24, y); g.lineTo(x + 24, y); g.lineTo(x + 24, y - 60); g.quadraticCurveTo(x + 24, y - 76, x + 9, y - 84); g.lineTo(x + 9, y - 104); };
      g.save(); shape(); g.clip(); g.fillStyle = b.bad ? "#ef4444" : "#8a8a8a"; g.fillRect(x - 24, y - b.fill * 100, 48, 100); g.restore();
      shape(); g.stroke();
    };
    const draw = () => {
      g.clearRect(0, 0, 960, 400);
      g.fillStyle = "#1c1c1c"; g.fillRect(40, 252, 800, 26);
      g.strokeStyle = "#4a4a4a"; g.lineWidth = 3;
      for (let x = 40 + (belt % 40); x < 840; x += 40) { g.beginPath(); g.moveTo(x, 254); g.lineTo(x - 12, 276); g.stroke(); }
      const live = (s: State) => (state === s ? "#ffffff" : "#6b6b6b");
      g.lineWidth = 4;
      g.strokeStyle = live("Fill"); g.strokeRect(FILL - 34, 30, 68, 60); g.beginPath(); g.moveTo(FILL, 90); g.lineTo(FILL, 128); g.stroke();
      g.strokeStyle = live("Inspect"); g.strokeRect(CAMERA - 32, 40, 64, 44); g.beginPath(); g.arc(CAMERA, 62, 12, 0, 7); g.stroke();
      if (state === "Inspect") { const b = bottles.find((q) => Math.abs(q.x - CAMERA) < 5); if (b) { g.strokeStyle = b.bad ? "#ef4444" : "#ffffff"; g.strokeRect(CAMERA - 40, 136, 80, 122); } }
      const held = bottles.find((b) => b.out > 0);
      const hx = held ? held.x + held.out * 110 : ARM + 40;
      const hy = held ? 142 - Math.sin(held.out * Math.PI) * 60 + (held.bad ? held.out * 95 : 0) : 96;
      g.strokeStyle = live("Pick"); g.lineWidth = 9; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(890, 26); g.lineTo((890 + hx) / 2 + 34, Math.min(hy, 90) + 6); g.lineTo(hx, hy); g.stroke(); g.lineCap = "butt";
      bottles.forEach(bottle);
      g.font = "400 21px Inter, sans-serif"; g.textAlign = "center"; g.fillStyle = "#b0b0b0";
      [["Fill", FILL], ["Camera", CAMERA], ["Robot arm", ARM]].forEach(([s, x]) => g.fillText(s as string, x as number, 312));
      g.fillText("Good", 850, 312); g.fillText("Rejected", 850, 384);
      const key = [state, latched.current, good, bad].join();
      if (key !== shown) { shown = key; setUi({ state, code: latched.current, on: [...faults.current], good, bad }); }
    };
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      step(Math.min(0.05, (now - last) / 1000) * (calm ? 0.5 : 1));
      last = now;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(loop); }
    });
    io.observe(c);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  const toggle = (i: number) => {
    faults.current[i] = !faults.current[i];
    setUi((u) => ({ ...u, on: [...faults.current] }));
  };
  return (
    <div className="demo sim">
      <canvas ref={canvas} width={960} height={400} role="img" aria-label="Bottles moving past a filler, a camera and a robot arm" />
      <div className="sim__states" aria-live="polite">
        {[...STATES, "Fault" as const].map((s) => <span key={s} data-on={ui.state === s || undefined}>{s}</span>)}
      </div>
      <div className="sim__row">
        <div role="group" aria-label="Cause a fault" className="sim__buttons">
          {["Open the guard", "Block the sensor", "Cut the heartbeat"].map((label, i) => <button key={label} type="button" aria-pressed={ui.on[i]} onClick={() => toggle(i)}>{label}</button>)}
          <button className="button" type="button" disabled={ui.state !== "Fault"} onClick={() => (reset.current = true)}>Reset</button>
        </div>
        <p className="sim__reg">Fault register <b>{ui.code.toString(2).padStart(3, "0")}</b> {ui.code ? FAULTS.filter((_, i) => (ui.code >> i) & 1).join(", ") : "Clear"}</p>
        <p className="sim__reg">{ui.good} good, {ui.bad} rejected</p>
      </div>
      <p className="demo__note">Cause a fault and the line stops. It won't restart until the cause is gone and you press reset. A simplified simulation of the project.</p>
    </div>
  );
}
