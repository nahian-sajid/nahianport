"use client";

import Image from "next/image";
import { useState } from "react";

const VIEWS = [
  ["device-front", "Closed", "The finished translator, held in one hand"],
  ["device-open", "Open it", "The case open, showing the Raspberry Pi 5 and its wiring"],
  ["device-battery", "Batteries", "Four battery cells beside the screen's driver board"],
] as const;

export default function Device() {
  const [view, setView] = useState(0);
  return (
    <div className="demo device">
      <div className="device__stage">
        {VIEWS.map(([src, , alt], i) => (
          <Image key={src} src={`/media/${src}.webp`} alt={i === view ? alt : ""} width={960} height={1280} sizes="(max-width: 900px) 92vw, 60vw" data-on={i === view || undefined} />
        ))}
      </div>
      <div className="device__tabs" role="group" aria-label="Look inside the translator">
        {VIEWS.map(([src, label], i) => <button key={src} type="button" aria-pressed={i === view} onClick={() => setView(i)}>{label}</button>)}
      </div>
    </div>
  );
}
