import Image from "next/image";
import { Contact, Nav } from "@/components/Shell";
import { builds, experience, facts, links, skills } from "@/content/site";

export const metadata = { title: "About", description: "Nahian Sajid is a computer engineer in Calgary and the founder of Hiantra." };

export default function About() {
  return (
    <>
      <Nav />
      <main>
        <section className="about wrap" id="about">
          <Image alt="Nahian Sajid" src="/nahian-profile.png" width={992} height={1056} sizes="(max-width: 800px) 90vw, 400px" />
          <div>
            <h1 className="page__title">About <span className="font-pixel">me</span></h1>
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
            <h2>What I <span className="font-pixel">build</span></h2>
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

        <section className="sheet" id="experience">
          <div className="wrap">
            <h2>Where I&apos;ve <span className="font-pixel">worked</span></h2>
            <ol className="jobs">
              {experience.map((j) => (
                <li key={j.role}>
                  <p className="meta">{j.when}</p>
                  <div><h3>{j.role}</h3><p>{j.where}</p></div>
                  <p>{j.text}</p>
                </li>
              ))}
            </ol>
            <h2 className="skills__title" id="tools">Tools I <span className="font-pixel">use</span></h2>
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
