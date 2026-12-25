"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { links } from "@/content/site";

const NAV: [string, string][] = [
  ["ABOUT", "/about"], ["WORK", "/work"], ["DEMOS", "/work#demos"], ["RESUME", links.resume], ["GITHUB", links.github], ["TALK", `mailto:${links.email}`],
];

export const Logo = () => (
  <svg width="28" height="28" viewBox="0 0 256 256" fill="none" aria-hidden="true">
    <path d="M0 0H84L172 132V0H256V256H172L84 124V256H0Z" fill="white" />
  </svg>
);

export function Nav() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    menu.current!.inert = !open;
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); opener.current?.focus(); } };
    addEventListener("keydown", key);
    menu.current!.querySelector("button")?.focus();
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header className="nav">
      <Link href="/" aria-label="Nahian Sajid, home"><Logo /></Link>
      <nav aria-label="Main">{NAV.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</nav>
      <button className="nav__open" type="button" aria-label="Open menu" aria-expanded={open} ref={opener} onClick={() => setOpen(true)}><Menu size={24} /></button>
      <div className="menu" data-open={open || undefined} ref={menu}>
        <div className="menu__head"><Logo /><button type="button" aria-label="Close menu" onClick={() => { setOpen(false); opener.current?.focus(); }}><X size={24} /></button></div>
        <nav aria-label="Menu">
          {NAV.map(([label, href], i) => <Link key={label} href={href} style={{ transitionDelay: open ? `${100 + i * 60}ms` : "0ms" }} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
      </div>
    </header>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact">
      <h2>Tell me what you&apos;re <span className="font-pixel">working on</span></h2>
      <a className="contact__email" href={`mailto:${links.email}`}>{links.email}</a>
      <footer className="footer">
        <span>&copy; 2026 Nahian Sajid</span>
        <a href={links.linkedin}>LinkedIn</a>
        <a href={links.github}>GitHub</a>
        <a href={links.resume}>Resume</a>
        <span className="footer__credit">Pixel font made from <a href="http://www.onlinewebfonts.com/fonts">Web Fonts</a>, licensed under CC BY 4.0</span>
      </footer>
    </section>
  );
}
