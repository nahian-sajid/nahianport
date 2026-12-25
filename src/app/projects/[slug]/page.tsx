import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact, Nav } from "@/components/Shell";
import { Picture } from "@/components/Picture";
import Demo from "@/components/demos";
import { bySlug, projects } from "@/content/projects";

type Props = { params: { slug: string } };
const pages = projects.filter((p) => p.slug);

export const dynamicParams = false;
export const generateStaticParams = () => pages.map((p) => ({ slug: p.slug }));

export function generateMetadata({ params }: Props): Metadata {
  const p = bySlug(params.slug);
  return { title: p?.title, description: p?.summary };
}

export default function ProjectPage({ params }: Props) {
  const p = bySlug(params.slug);
  if (!p) notFound();
  const next = pages[(pages.indexOf(p) + 1) % pages.length];
  const cover = p.steps || p.demo ? undefined : p.cover;

  return (
    <>
      <Nav />
      <main className="project wrap" id="top">
        <header>
          <p className="meta">{p.kind}, {p.year}</p>
          <h1>{p.title}</h1>
          <p className="project__lede">{p.lede}</p>
          {p.links && (
            <p className="project__links">
              {p.links.map((l, i) => <a className={i ? "button button--quiet" : "button"} href={l.href} key={l.label}>{l.label}</a>)}
            </p>
          )}
        </header>

        {p.demo && <div className="project__demo"><Demo name={p.demo} /></div>}

        {cover && (
          <div className={`project__cover project__cover--${cover.length}`}>
            {cover.map((m) => <Picture key={m.src} media={m} sizes="(max-width: 900px) 92vw, 1200px" priority />)}
          </div>
        )}

        {p.metrics && (
          <dl className="metrics">
            {p.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}
          </dl>
        )}

        {p.overview && (
          <section className="split">
            <h2>{p.overview.title}</h2>
            <div>
              <p>{p.overview.text}</p>
              {p.highlights && <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
              <p className="meta">{p.tech.join(", ")}</p>
            </div>
          </section>
        )}

        {p.steps && (
          <section className="steps">
            {p.steps.map((s) => (
              <figure key={s.title}>
                <div><Picture media={s.image} sizes="(max-width: 700px) 92vw, 560px" /></div>
                <figcaption><strong>{s.title}</strong> {s.text}</figcaption>
              </figure>
            ))}
          </section>
        )}

        {p.notes && (
          <section className="split">
            <h2>{p.notes.title}</h2>
            <ul>{p.notes.items.map((n) => <li key={n}>{n}</li>)}</ul>
          </section>
        )}

        {p.gallery && (
          <section className="gallery" aria-label="Photos and videos">
            {p.gallery.map((m) => <Picture key={m.src} media={m} sizes="(max-width: 700px) 92vw, 400px" />)}
          </section>
        )}

        <Link className="next" href={`/projects/${next.slug}`}><span className="meta">Next project</span>{next.title}</Link>
      </main>
      <Contact />
    </>
  );
}
