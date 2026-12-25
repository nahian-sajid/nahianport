"use client";

import { useState } from "react";
import { hrefOf, projects } from "@/content/projects";

const counts = new Map<string, number>();
projects.forEach((p) => p.tech.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
// Only offer filters that group at least two projects.
const filters = Array.from(counts).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

export default function ProjectList() {
  const [tech, setTech] = useState("");
  const shown = projects.filter((p) => !tech || p.tech.includes(tech));
  return (
    <>
      <div className="filters" role="group" aria-label="Filter by technology">
        {[["", projects.length] as const, ...filters].map(([name, n]) => (
          <button key={name} type="button" aria-pressed={tech === name} onClick={() => setTech(name)}>
            {name || "All"} <span>{n}</span>
          </button>
        ))}
      </div>
      <ul className="rows" aria-live="polite">
        {shown.map((p) => {
          const href = hrefOf(p);
          const body = (
            <>
              <span className="rows__title">{p.title}</span>
              <span className="rows__text">{p.summary}</span>
              <span className="rows__year">{p.year}</span>
              <span className="rows__go" aria-hidden="true">{href && (p.slug ? "→" : "↗")}</span>
            </>
          );
          return <li key={p.title}>{href ? <a href={href}>{body}</a> : <div>{body}</div>}</li>;
        })}
      </ul>
    </>
  );
}
