import type { Metadata } from "next";
import "./commissions.css";
import {getSiteContent} from "@/lib/site-content";
import CommissionEntrance from "@/components/commission-entrance";

export const metadata: Metadata = { title: "Commissions | Jirapu Kei" };

function CommissionCard({title, entries, tone}: {title: string; entries: {title: string; lines: string[]}[]; tone: "pink" | "cream"}) {
  return <section className={`pastel-card commission-card commission-card--${tone}`} aria-label={title}>
    <svg className="pastel-card-dots" aria-hidden="true"><rect width="100%" height="100%" rx="20" /></svg>
    <h2>{title}</h2>
    <div className="commission-card-entries" tabIndex={0} aria-label={title+" content"}>
      {entries.map((entry,index) => <div className="commission-entry" key={index}>
        <h3>{entry.title}</h3>
        {entry.lines.length > 0 && <div>{entry.lines.map((line, index) => <p key={index}>{line}</p>)}</div>}
      </div>)}
    </div>
  </section>;
}

export default async function CommissionsPage() {
  const {commissions:c,commissionArt}=await getSiteContent();
  return <CommissionEntrance>
    <div className="commission-intro">
      <h1>{c.heading==="Terms of Service"?<span className="title-sticker-art"><img src="/assets/commission-heading.png" alt="Terms of Service" draggable={false} width={712} height={196}/><img className="title-lettering" src="/assets/commission-lettering.png" alt="" aria-hidden="true" width={654} height={135} draggable={false}/></span>:<span className="title-sticker-art cms-title">{c.heading}</span>}</h1>
      <div className="commission-status-row">
        <div className="commission-status" aria-label={c.statusLabel+": "+c.status}>
          <span>{c.statusLabel}</span><span>{c.status}</span>
        </div>
        {c.queueUrl?<a className="commission-queue" href={c.queueUrl} target="_blank" rel="noopener noreferrer" aria-label="Open commission queue"><span aria-hidden="true">→</span></a>:<button className="commission-queue" type="button" disabled aria-label="Commission queue (not available yet)"><span aria-hidden="true">→</span></button>}
      </div>
    </div>
    <div className="commission-layout">
      <aside className="commission-character">
        <div className="commission-character-art" tabIndex={0} aria-describedby="commission-speech">
          <img src={commissionArt.src} alt={commissionArt.alt} width={517} height={517} draggable={false}/>
          <span id="commission-speech" className="commission-speech">{c.speech}</span>
        </div>
      </aside>
      <div className="commission-cards">
        <CommissionCard title={c.pricingTitle} entries={c.pricing} tone="pink"/>
        <CommissionCard title={c.termsTitle} entries={c.terms} tone="cream"/>
      </div>
    </div>
  </CommissionEntrance>;
}
