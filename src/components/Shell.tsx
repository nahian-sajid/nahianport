import Link from "next/link";
import { links } from "@/content/site";

export function Nav({ over = false }: { over?: boolean }) {
  return (
    <header className={over ? "nav nav--over" : "nav"}>
      <Link className="logo" href="/">Nahian.</Link>
      <nav aria-label="Main">
        <Link href="/#about">About</Link>
        <Link href="/#work">Work</Link>
        <a href={links.resume}>Resume</a>
        <Link href="/#contact">Contact</Link>
      </nav>
    </header>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact">
      <h2>Tell me what you&apos;re working on.</h2>
      <p>Hiring, starting a project, or want to talk about AI agents and hardware? Email is the best way to reach me.</p>
      <a className="contact__email" href={`mailto:${links.email}`}>{links.email}</a>
      <footer className="footer">
        <span>&copy; 2026 Nahian Sajid</span>
        <a href={links.linkedin}>LinkedIn</a>
        <a href={links.github}>GitHub</a>
        <a href={links.resume}>Resume</a>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  );
}
