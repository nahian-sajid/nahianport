"use client";

import { useEffect, useRef } from "react";

const ring = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
  return [(Math.cos(a) * 92).toFixed(2), (Math.sin(a) * 92).toFixed(2)];
});

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    let dead = false;
    let stop = () => {};
    import("./portrait")
      .then((m) => {
        if (!dead) stop = m.mount(root.current!, "/hero/nahian.bin");
      })
      .catch(() => {
        if (root.current) root.current.dataset.phase = "failed";
      });
    return () => {
      dead = true;
      stop();
    };
  }, []);

  return (
    <section className="hero" data-phase="loading" ref={root}>
      <div className="hero__stage" data-stage aria-hidden="true" />
      <div className="hero__loader" data-loader role="progressbar" aria-label="Loading the dots" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <svg viewBox="-110 -110 220 220" aria-hidden="true">
          {ring.map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="1.6" />)}
        </svg>
        <span className="hero__counter" data-counter>000</span>
        <span className="hero__label" data-label>66,000 dots</span>
      </div>
      <h1 className="hero__name"><span>Nahian</span> <span>Sajid</span></h1>
      <div className="hero__foot">
        <p className="hero__tagline">I build software that listens, sees and answers.</p>
        <p className="hero__actions">
          <a className="button" href="#work">See my work</a>
          <button className="button button--quiet" type="button" aria-pressed="false" data-glasses>Put on the glasses</button>
        </p>
      </div>
    </section>
  );
}
