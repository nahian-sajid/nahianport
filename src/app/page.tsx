import Image from "next/image";
import Link from "next/link";
import Hero from "./hero/Hero";
import { Contact, Nav } from "@/components/Shell";
import { Picture } from "@/components/Picture";
import Demo from "@/components/demos";
import ProjectList from "@/components/ProjectList";
import { projects } from "@/content/projects";
import { builds, experience, facts, links, skills } from "@/content/site";

export default function Home() {
  return (
    <>
      <Nav over />
      <main id="top">
        <Hero />

        <section className="about wrap" id="about">
          <Image alt="Nahian Sajid" src="/nahian-profile.png" width={992} height={1056} sizes="(max-width: 800px) 90vw, 400px" />
          <div>
            <h2 className="sr-only">About</h2>
            <p className="about__lead">
              I&apos;m a computer engineer who likes finishing things. That has meant an AI receptionist, a phone app
              in the stores, a sign language translator you can hold, and a chip design that trades a little accuracy
              for power.
            </p>
            <dl className="facts">
              {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="sheet" id="build">
          <div className="wrap">
            <h2>What I build</h2>
            <ol className="builds">
              {builds.map(([title, text], i) => (
                <li key={title}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="wrap work" id="work">
          <h2>Selected work</h2>
          {projects.filter((p) => p.featured).map((p) => (
            <article className="feature" key={p.title}>
              {p.demo ? <Demo name={p.demo} /> : (
                <Link className="feature__media" href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true">
                  {p.cover!.map((m) => <Picture key={m.src} media={m} sizes="(max-width: 900px) 92vw, 60vw" />)}
                </Link>
              )}
              <div className="feature__text">
                <p className="meta">{p.kind}, {p.year}</p>
                <h3><Link href={`/projects/${p.slug}`}>{p.title}</Link></h3>
                <p>{p.summary}</p>
                <p className="feature__links">
                  <Link href={`/projects/${p.slug}`}>Read more<span className="sr-only"> about {p.title}</span></Link>
                  {p.links?.slice(0, 1).map((l) => <a key={l.href} href={l.href}>{l.label} ↗</a>)}
                </p>
              </div>
            </article>
          ))}
        </section>

        <section className="sheet" id="lab">
          <div className="wrap">
            <div className="lab__head">
              <h2>A chip that&apos;s wrong on purpose</h2>
              <p>
                Neural networks multiply all day and can live with small errors, so my team built a multiplier that
                skips the digits that matter least. Drag across the picture to compare it with exact math, then remove
                more columns and see when it falls apart.
              </p>
            </div>
            <Demo name="lab" />
            <Link className="button" href="/projects/approximate-radix-4-booth-multiplier">Read how it works</Link>
          </div>
        </section>

        <section className="wrap all" id="projects">
          <h2>All projects</h2>
          <ProjectList />
        </section>

        <section className="sheet" id="experience">
          <div className="wrap">
            <h2>Experience</h2>
            <ol className="jobs">
              {experience.map((j) => (
                <li key={j.role}>
                  <p className="meta">{j.when}</p>
                  <div><h3>{j.role}</h3><p>{j.where}</p></div>
                  <p>{j.text}</p>
                </li>
              ))}
            </ol>
            <h2 className="skills__title" id="tools">Tools I use</h2>
            <dl className="skills">
              {skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <a className="button" href={links.resume}>Open my resume</a>
          </div>
        </section>
      </main>
      <Contact />
    </>
  );
}
