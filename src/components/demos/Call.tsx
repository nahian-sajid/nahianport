"use client";

import { useEffect, useRef, useState } from "react";
import peaks from "@/lib/peaks.json";

const LINES: [number, "ai" | "caller", string][] = [
  [0, "ai", "Thanks for calling Bow River Plumbing. I'm the AI receptionist. How can I help?"],
  [5.171, "caller", "My water heater's leaking. Are you still open?"],
  [8.359, "ai", "We're closed for the night. I can flag this as urgent for the team. Where's the leak coming from?"],
  [13.85, "caller", "The bottom of the tank. How much is a new one?"],
  [17.165, "ai", "That depends on the tank and the installation. Can I have a plumber call you with a quote?"],
  [22.187, "caller", "Yes, it's Mike. You can call me back on this number."],
  [25.545, "ai", "Thanks, Mike. I've marked your message as urgent for the plumber."],
];
const LENGTH = 29.2;
const clock = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;

export default function Call() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      setAt(audio.current?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const line = at || playing ? LINES.reduce((n, l, i) => (at >= l[0] - 0.15 ? i : n), 0) : -1;
  const play = (from?: number) => {
    const a = audio.current!;
    if (from !== undefined) a.currentTime = from;
    setDone(false);
    a.play().catch(() => setPlaying(false));
  };

  return (
    <div className="demo call">
      <audio
        ref={audio} src="/media/call.mp3" preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { setDone(true); setAt(0); }}
      />
      <div className="call__bar">
        <button className="button" type="button" onClick={() => (playing ? audio.current!.pause() : play())}>
          {playing ? "Pause" : at ? "Keep listening" : "Play the call"}
        </button>
        <svg className="call__wave" viewBox={`0 0 ${peaks.length * 6} 80`} preserveAspectRatio="none" aria-hidden="true"
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); play(((e.clientX - r.left) / r.width) * LENGTH); }}>
          {peaks.map((p, i) => <rect key={i} x={i * 6} y={40 - p * 38} width="3" height={p * 76} rx="1.5" data-on={i / peaks.length < at / LENGTH || undefined} />)}
        </svg>
        <span className="call__time">{clock(at)} / {clock(LENGTH)}</span>
      </div>
      <ol className="call__lines">
        {LINES.map(([t, who, text], i) => (
          <li key={t} className={who} data-now={i === line || undefined}>
            <button type="button" onClick={() => play(t)}><span className="sr-only">{who === "ai" ? "Receptionist: " : "Caller: "}</span>{text}</button>
          </li>
        ))}
      </ol>
      <p className="call__result" data-on={done || undefined}><strong>What the plumber gets</strong> Urgent: Mike, water heater leaking from the bottom of the tank. Wants a call back with a quote.</p>
      <p className="demo__note">A sample call with recorded voices.</p>
    </div>
  );
}
