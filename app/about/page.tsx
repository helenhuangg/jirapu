import type { Metadata } from "next";
import AboutCamera from "@/components/about-camera";
import "./about.css";

export const metadata: Metadata = { title: "About | Jirapu Kei" };

const sections = [
  { label: "likes", text: "mods mods mods mods" },
  { label: "dislikes", text: "mods mods mods mods" },
  { label: "what i do", text: "mods mods mods mods" },
];

export default function AboutPage() {
  return <main className="about-stage" aria-label="About">
    <h1 className="about-heading"><span className="title-sticker-art"><img src="/assets/about-heading.png" alt="About" width={301} height={178} draggable={false}/><img className="title-lettering" src="/assets/about-lettering.png" alt="" aria-hidden="true" width={243} height={117} draggable={false}/></span></h1>
    <div className="about-layout">
      <AboutCamera />
      <section className="pastel-card about-card" aria-label="About Jira and Essa">
        <svg className="pastel-card-dots" aria-hidden="true"><rect width="100%" height="100%" rx="20"/></svg>
        <div className="about-intro">
          <h2>hi i’m jira/essa!</h2>
          <p>they/them</p>
        </div>
        <dl className="about-details">
          {sections.map(({label,text})=><div key={label}>
            <dt>{label}</dt><dd>{text}</dd>
          </div>)}
        </dl>
      </section>
    </div>
  </main>;
}
