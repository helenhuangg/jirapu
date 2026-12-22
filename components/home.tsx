"use client";
import DraggableSticker from "./sticker";
import {playSfx} from "@/lib/sfx";
import {useRef,type MouseEvent} from "react";

const stickers = [
  {id:"treble",label:"Treble clef sticker",src:"treble.png"},
  {id:"star-big",label:"Large star sticker",src:"star-big.png"},
  {id:"star-small",label:"Small star sticker",src:"star-small.png"},
  {id:"note",label:"Music note sticker",src:"note.png"},
  {id:"character",label:"Character sticker",src:"character.png"}
] as const;
export default function Home() {
  const clickMotion=useRef<Animation|null>(null);
  function bounce(event:MouseEvent<HTMLButtonElement>) {
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    clickMotion.current?.cancel();
    clickMotion.current=event.currentTarget.animate([
      {transform:"translateY(0) scale(1)",offset:0},
      {transform:"translateY(3px) scale(1.085,.91)",offset:.16},
      {transform:"translateY(-17px) scale(.96,1.10) rotate(-1.2deg)",offset:.39},
      {transform:"translateY(3px) scale(1.045,.955) rotate(.7deg)",offset:.65},
      {transform:"translateY(-3px) scale(.987,1.025)",offset:.84},
      {transform:"translateY(0) scale(1)",offset:1},
    ],{duration:690,easing:"cubic-bezier(.22,.75,.25,1)"});
  }
  return <main className="home-stage" aria-label="Jirapu Kei home">
    <section className="hero-brand" aria-label="Jirapu Kei, Marvel Rivals Modder and Multi-Media Artist">
      <h1 className="sr-only">Jirapu Kei</h1>
      {/* Original logo exported from the user's Figma layer. */}
      <button className="brand-logo-button" type="button" aria-label="Bounce Jirapu Kei wordmark" onClick={bounce}><img className="brand-logo" src="/assets/logo.png" alt="Jirapu Kei" draggable={false} onPointerEnter={event=>{if(event.pointerType==="mouse"||event.pointerType==="pen")playSfx("video-game");}} /></button>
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
