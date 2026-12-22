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
import type {defaultHome} from "@/lib/content-defaults";
function SocialIcon({url,label,src,classes}:{url:string;label:string;src:string;classes:string}) {
  const image=<img src={src} alt={label} draggable={false}/>;
  return url?<a className={classes} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>{image}</a>:<div className={classes} title={label}>{image}</div>;
}
export default function Home({content}:{content:typeof defaultHome}) {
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
    <section className="hero-brand" aria-label={"Jirapu Kei, "+content.bio}>
      <h1 className="sr-only">Jirapu Kei</h1>
      {/* Original logo exported from the user's Figma layer. */}
      <button className="brand-logo-button" type="button" aria-label="Bounce Jirapu Kei wordmark" onClick={bounce}><img className="brand-logo" src="/assets/logo.png" alt="Jirapu Kei" draggable={false} onPointerEnter={event=>{if(event.pointerType==="mouse"||event.pointerType==="pen")playSfx("video-game");}} /></button>
      <div className="brand-row flex items-center">
        <div className="tagline">{content.bio}</div>
        <SocialIcon url={content.discordUrl} label="Discord" src="/assets/discord.svg" classes="flower-box aqua social"/>
        <SocialIcon url={content.kofiUrl} label="Ko-fi" src="/assets/kofi.svg" classes="flower-box pink social"/>
        <SocialIcon url={content.flowerUrl} label="Flower link" src="/assets/flower.png" classes="flower-box aqua"/>
      </div>
    </section>
    {stickers.map(sticker=><DraggableSticker key={sticker.id} {...sticker}/>)}
  </main>
}
