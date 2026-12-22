import type { Metadata } from "next";
import {getSiteContent} from "@/lib/site-content";
import AboutCamera from "@/components/about-camera";
import "./about.css";

export const metadata: Metadata = { title: "About | Jirapu Kei" };

export default async function AboutPage() {
  const {about:a,photos}=await getSiteContent();
  return <main className="about-stage" aria-label="About">
    <h1 className="about-heading"><span className="title-sticker-art"><img src="/assets/about-heading.png" alt="About" width={301} height={178} draggable={false}/><img className="title-lettering" src="/assets/about-lettering.png" alt="" aria-hidden="true" width={243} height={117} draggable={false}/></span></h1>
    <div className="about-layout">
      <AboutCamera photos={photos} />
      <section className="pastel-card about-card" aria-label="About Jira and Essa">
        <svg className="pastel-card-dots" aria-hidden="true"><rect width="100%" height="100%" rx="20"/></svg>
        <div className="about-intro">
          <h2>{a.heading}</h2>
          <p>{a.pronouns}</p>
        </div>
        <dl className="about-details" tabIndex={0} aria-label="About description">
          {a.sections.map(({label,text},index)=><div key={index}>
            <dt>{label}</dt><dd>{text}</dd>
          </div>)}
        </dl>
      </section>
    </div>
  </main>;
}
