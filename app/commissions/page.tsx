import type { Metadata } from "next";
import "./commissions.css";
import CommissionEntrance from "@/components/commission-entrance";

export const metadata: Metadata = { title: "Commissions | Jirapu Kei" };

const accessories = {
  title: "Custom Accessories: ~$40-$45",
  lines: ["NOTE: this does not include the accessories ui animation, only the 3D model."],
};
const remesh = {
  title: "Remesh Mod: ~$30-$130",
  lines: ["simple remove parts of model: $30", "hair swap/minor changes: $70-$90", "full model: $100-$130 based on complexity.", "rush fee might apply."],
};
const privacy = {
  title: "Privacy Fee: +10%",
  lines: ["NOTE: i will be allowed to share the pictures of the commission, but will not share the file to public. please notify me at the start of work progress, otherwise i will assume public."],
};
const pricing = [
  { title: "Paid Request: $20+", lines: ["alternate my existing mods.", "recolor: $20 (NO CHROMA, ONLY DEFAULT)", "model swap to different skin: $30 (same character) ~ $50 (different character)"] },
  { title: "Retexture (Recolor): ~$20-$25", lines: [] },
  accessories, remesh, privacy,
];
const terms = [
  { title: "Please Send Me:", lines: ["+ reference pictures, or you can browse through rivals skin website. my mods are a combination of multiple skins assets put together to create. if you don’t have any exact ideas in mind, feel free to DM me so i can send suggestions.", "+ deadlines (if there’s any, will come with a small fee if it’s too rushed)", "+ public or private mod note."] },
  accessories, remesh, privacy,
];

function CommissionCard({title, entries, tone}: {title: string; entries: {title: string; lines: string[]}[]; tone: "pink" | "cream"}) {
  return <section className={`pastel-card commission-card commission-card--${tone}`} aria-label={title}>
    <svg className="pastel-card-dots" aria-hidden="true"><rect width="100%" height="100%" rx="20" /></svg>
    <h2>{title}</h2>
    <div className="commission-card-entries">
      {entries.map(entry => <div className="commission-entry" key={entry.title}>
        <h3>{entry.title}</h3>
        {entry.lines.length > 0 && <div>{entry.lines.map((line, index) => <p key={index}>{line}</p>)}</div>}
      </div>)}
    </div>
  </section>;
}

export default function CommissionsPage() {
  return <CommissionEntrance>
    <div className="commission-intro">
      <h1><span className="title-sticker-art"><img src="/assets/commission-heading.png" alt="Terms of Service" draggable={false} width={712} height={196}/><img className="title-lettering" src="/assets/commission-lettering.png" alt="" aria-hidden="true" width={654} height={135} draggable={false}/></span></h1>
      <div className="commission-status-row">
        <div className="commission-status" aria-label="Commission status: opened">
          <span>COMMISSION STATUS</span><span>opened</span>
        </div>
        <button className="commission-queue" type="button" disabled aria-label="Commission queue (not available yet)"><span aria-hidden="true">→</span></button>
      </div>
    </div>
    <div className="commission-layout">
      <aside className="commission-character">
        <div className="commission-character-art" tabIndex={0} aria-describedby="commission-speech">
          <img src="/assets/commission-character.png" alt="Jirapu Kei character illustration" width={517} height={517} draggable={false}/>
          <span id="commission-speech" className="commission-speech">Have questions? DM me here!</span>
        </div>
      </aside>
      <div className="commission-cards">
        <CommissionCard title="PRICING" entries={pricing} tone="pink"/>
        <CommissionCard title="TOS" entries={terms} tone="cream"/>
      </div>
    </div>
  </CommissionEntrance>;
}
