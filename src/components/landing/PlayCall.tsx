"use client";

import { Play, Square } from "lucide-react";
import { useRef, useState } from "react";
import { LINES } from "@/content/call";

export default function PlayCall() {
  const audio = useRef<HTMLAudioElement>(null);
  const [line, setLine] = useState(-1);
  const on = line >= 0;
  const toggle = () => {
    const a = audio.current!;
    if (on) return a.pause();
    a.currentTime = 0;
    a.play().catch(() => setLine(-1));
  };
  return (
    <div className="land__play">
      <audio
        ref={audio} src="/media/call.mp3" preload="none"
        onPlay={() => setLine(0)} onPause={() => setLine(-1)} onEnded={() => setLine(-1)}
        onTimeUpdate={(e) => { const t = e.currentTarget.currentTime; if (!e.currentTarget.paused) setLine(LINES.reduce((n, l, i) => (t >= l[0] - 0.1 ? i : n), 0)); }}
      />
      <button type="button" onClick={toggle} aria-pressed={on}>
        {on ? <Square size={14} fill="white" aria-hidden /> : <Play size={14} fill="white" aria-hidden />}
        <span>{on ? "STOP THE CALL" : "HEAR MY AI ANSWER"}</span>
      </button>
      <p className="font-pixel" aria-live="polite">{on ? `${LINES[line][1] === "ai" ? "AI" : "Caller"}: ${LINES[line][2]}` : ""}</p>
    </div>
  );
}
