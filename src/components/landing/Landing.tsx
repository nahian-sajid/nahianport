import Link from "next/link";
import Portrait from "@/components/landing/Portrait";
import PlayCall from "@/components/landing/PlayCall";
import { Nav } from "@/components/Shell";
import { projects } from "@/content/projects";
import { links } from "@/content/site";

const VIDEO = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260725_114042_d2ed2a89-f2fa-449b-9609-da456344257b.mp4";
const chips: [string, string, string][] = [
  ["App Store", "live", "/projects/vug-social"],
  ["ASL", "2-way", "/projects/portable-english-asl-translator"],
  ["Chip area", "\u221212%", "/projects/approximate-radix-4-booth-multiplier"],
];
const playable = projects.filter((p) => p.demo || p.links?.some((l) => l.href.includes("github.io/nahian-sajid/"))).length;

export default function Landing({ video = false }: { video?: boolean }) {
  return (
    <main className="land">
      {video ? <video className="land__video" src={VIDEO} autoPlay muted loop playsInline /> : <Portrait />}
      <div className="land__ui">
        <Nav />
        <div className="land__meta">
          <div>
            <p className="land__title">NAHIAN<br /><span className="font-pixel">SAJID</span></p>
            <p className="land__star">*</p>
            <p className="land__blurb font-pixel">Hiantra is my<br />company - I started<br />it in 2026 to answer<br />&ldquo;every missed call&rdquo;</p>
          </div>
          <div><p className="land__title">SOFTWARE &amp;<br /><span className="font-pixel">HARDWARE</span></p></div>
          <div>
            <h2 className="land__label font-pixel">What I Do</h2>
            <p className="land__body">I build AI, apps and devices, down to the chips they run on</p>
          </div>
          <div>
            <h2 className="land__label font-pixel">Skills</h2>
            <ul>
              <li>AI Agents &amp; Voice</li>
              <li>Mobile Apps (React Native)</li>
              <li>Web Development (React/Next.js)</li>
              <li>Embedded &amp; Raspberry Pi</li>
              <li>Chip Design &amp; FPGA</li>
              <li>Small Trained Models</li>
            </ul>
          </div>
        </div>
        <div className="land__gap" />
        <div className="land__bottom">
          <div className="land__row">
            <h1>I build<br />software that<br /><span className="font-pixel">listens</span>, sees<br />&amp; <span className="font-pixel">answers</span></h1>
            <div className="land__side">
              <PlayCall />
              <div className="land__chips">
                {chips.map(([a, b, href]) => <Link key={a} href={href}><strong>{a}</strong><span>{b}</span></Link>)}
              </div>
            </div>
          </div>
          <div className="land__foot">
            <p>Computer engineer in Calgary, founder of Hiantra. <a href={`mailto:${links.email}`}>Email me</a></p>
            <p><Link href="/work">{projects.length} projects &bull; {playable} you can try right here</Link></p>
          </div>
        </div>
      </div>
    </main>
  );
}
