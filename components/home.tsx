"use client";
import DraggableSticker from "./sticker";
import {playSfx} from "@/lib/sfx";

const stickers = [
  {id:"treble",label:"Treble clef sticker",src:"treble.png"},
  {id:"star-big",label:"Large star sticker",src:"star-big.png"},
  {id:"star-small",label:"Small star sticker",src:"star-small.png"},
  {id:"note",label:"Music note sticker",src:"note.png"},
  {id:"character",label:"Character sticker",src:"character.png"}
] as const;
export default function Home() {
  return <main className="home-stage" aria-label="Jirapu Kei home">
    <section className="hero-brand" aria-label="Jirapu Kei, Marvel Rivals Modder and Multi-Media Artist">
      <h1 className="sr-only">Jirapu Kei</h1>
      {/* Original logo exported from the user's Figma layer. */}
      <img className="brand-logo" src="/assets/logo.png" alt="Jirapu Kei" draggable={false} onPointerEnter={event=>{if(event.pointerType==="mouse"||event.pointerType==="pen")playSfx("video-game");}} />
      <div className="brand-row flex items-center">
        <div className="tagline">Marvel Rivals Modder &amp; Multi-Media Artist</div>
        <div className="flower-box aqua social" title="Discord"><img src="/assets/discord.svg" alt="Discord" draggable={false}/></div>
        <div className="flower-box pink social" title="Ko-fi"><img src="/assets/kofi.svg" alt="Ko-fi" draggable={false}/></div>
        <div className="flower-box aqua"><img src="/assets/flower.png" alt="" draggable={false}/></div>
      </div>
    </section>
    {stickers.map(sticker=><DraggableSticker key={sticker.id} {...sticker}/>)}
  </main>
}
