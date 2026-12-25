"use client";

import { useEffect, useRef, useState } from "react";

const MAX = 260;
const LIMIT = 7;
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());

export default function Monitor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wear = useRef(0);
  const clear = useRef(false);
  const [w, setW] = useState(0);
  const [ui, setUi] = useState({ value: 2, status: "Healthy", early: "" });

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    let data: { v: number; m: number; s: number; odd: boolean }[] = [];
    let [mean, variance, streak, time, since, alarm, caught] = [2, 0.05, 0, 0, 0, 0, 0];
    const add = () => {
      time += 0.1;
      const v = Math.max(0, 2 + 0.25 * Math.sin(time * 1.7) + gauss() * 0.16 + wear.current * 5.6 * (0.9 + 0.1 * Math.sin(time * 9)) + (Math.random() < wear.current * 0.3 ? wear.current * 1.5 : 0));
      const sd = Math.sqrt(variance);
      const odd = time > 3 && v > mean + 4 * sd;
      streak = odd ? streak + 1 : 0;
      if (streak >= 3 && !caught) caught = time;
      if (v > LIMIT && !alarm) alarm = time;
      if (!odd && !caught) { mean += (v - mean) * 0.03; variance = Math.max(0.03, variance + ((v - mean) ** 2 - variance) * 0.03); }
      data.push({ v, m: mean, s: sd, odd });
      if (data.length > MAX) data.shift();
    };
    for (let i = 0; i < 200; i++) add();
    const draw = () => {
      const X = (i: number) => (i / (MAX - 1)) * 960;
      const Y = (v: number) => 330 - v * 34;
      g.clearRect(0, 0, 960, 360);
      g.fillStyle = "rgb(127 168 163 / .2)"; g.beginPath();
      data.forEach((d, i) => g.lineTo(X(i), Y(d.m + 4 * d.s)));
      for (let i = data.length - 1; i >= 0; i--) g.lineTo(X(i), Y(Math.max(0, data[i].m - 4 * data[i].s)));
      g.fill();
      g.strokeStyle = "#e98a6b"; g.setLineDash([8, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(LIMIT)); g.lineTo(960, Y(LIMIT)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = "#f0e5c8"; g.lineWidth = 2.5; g.lineJoin = "round"; g.beginPath(); data.forEach((d, i) => g.lineTo(X(i), Y(d.v))); g.stroke();
      g.fillStyle = "#e2ab4c"; data.forEach((d, i) => { if (d.odd) { g.beginPath(); g.arc(X(i), Y(d.v), 4.5, 0, 7); g.fill(); } });
      g.font = "400 18px Geist, sans-serif"; g.fillStyle = "#e98a6b"; g.fillText("Shutdown limit", 14, Y(LIMIT) - 12); g.fillStyle = "#9dbbb6"; g.fillText("Learned normal range", 14, Y(0) + 4);
    };
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      if (clear.current) { clear.current = false; data = []; [mean, variance, streak, time, alarm, caught] = [2, 0.05, 0, 0, 0, 0]; for (let i = 0; i < 200; i++) add(); }
      since += Math.min(100, now - last); last = now;
      if (since > 60) {
        since = 0; add(); draw();
        const v = data[data.length - 1].v;
        setUi({ value: v, status: alarm ? "Over the limit" : caught ? "Check it soon" : "Healthy", early: caught && alarm ? `The model spoke up ${Math.max(0, alarm - caught).toFixed(1)} seconds before the limit.` : caught ? "The model noticed. The limit hasn't been reached." : "Nothing unusual." });
      }
      frame = requestAnimationFrame(loop);
    };
    draw();
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(loop); } });
    io.observe(c);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div className="demo sim">
      <canvas ref={canvas} width={960} height={360} role="img" aria-label="Live vibration readings with the learned normal range and the shutdown limit" />
      <div className="sim__row">
        <label className="sim__wear"><span>Wear out the bearing <b>{Math.round(w * 100)}%</b></span>
          <input type="range" min="0" max="1" step="0.01" value={w} onChange={(e) => { wear.current = +e.target.value; setW(+e.target.value); }} /></label>
        <p className="sim__reg">Vibration <b>{ui.value.toFixed(1)}</b> mm/s</p>
        <p className="sim__reg"><b>{ui.status}</b> {ui.early}</p>
        <button className="button button--quiet" type="button" onClick={() => { wear.current = 0; setW(0); clear.current = true; }}>Fit a new bearing</button>
      </div>
      <p className="demo__note">Made-up readings, and a simple statistical check in place of the project's TensorFlow model. The idea is the same: learn what normal looks like, then speak up early.</p>
    </div>
  );
}
