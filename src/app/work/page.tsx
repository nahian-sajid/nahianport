import Link from "next/link";
import Demo from "@/components/demos";
import { Picture } from "@/components/Picture";
import ProjectList from "@/components/ProjectList";
import { Contact, Nav } from "@/components/Shell";
import { projects } from "@/content/projects";

export const metadata = { title: "Work", description: "Projects by Nahian Sajid, most of which you can try in your browser." };

export default function Work() {
  return (
    <>
      <Nav />
      <main>
        <section className="wrap work" id="work">
          <h1 className="page__title">Selected <span className="font-pixel">work</span></h1>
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

        <section className="sheet" id="demos">
          <div className="wrap">
            <div className="lab__head">
              <h2>A chip that&apos;s wrong on <span className="font-pixel">purpose</span></h2>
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
          <h2>All <span className="font-pixel">projects</span></h2>
          <ProjectList />
        </section>
      </main>
      <Contact />
    </>
  );
}
