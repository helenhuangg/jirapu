"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import type {MusicTrack} from "@/lib/content-defaults";
import MusicPlayer from "./music-player";
import CursorTrail from "./cursor-trail";
import {useEffect,useLayoutEffect,useRef,useState} from "react";
import gsap from "gsap";
import {preloadSfx,playSfx} from "@/lib/sfx";
import {usePageWipe} from "./page-wipe";

function FooterClock({timezone}:{timezone:string}) {
  const [now,setNow]=useState("");
  useEffect(()=>{
    const format=new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",timeZoneName:"short",timeZone:timezone==="local"?undefined:timezone});
    const update=()=>setNow(format.format(new Date()));
    update();
    const interval=setInterval(update,1000);
    return ()=>clearInterval(interval);
  },[timezone]);
  return <time>{now||"00:00:00"}</time>;
}
const links = [["home","/"],["commissions","/commissions"],["about","/about"]] as const;
export default function SiteShell({children,playlistId,tracks,timezone,trailAssets}:{children:React.ReactNode;playlistId:string;tracks:MusicTrack[];timezone:string;trailAssets:string[]}) {
  const path=usePathname();
  const wipe=usePageWipe(path);
  const [headerHidden,setHeaderHidden]=useState(false);
  const viewportRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(window.matchMedia("(min-width: 701px) and (hover: hover) and (pointer: fine)").matches){preloadSfx();return;}
    // Load only small pickup/drop sounds after the critical first render.
    const timer=setTimeout(()=>preloadSfx(["pop","blop"]),650);
    return ()=>clearTimeout(timer);
  },[]);
  useLayoutEffect(()=>{
    const viewport=viewportRef.current;
    if(!viewport)return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    if(reduced.matches){viewport.dataset.intro="done";return;}
    if(window.matchMedia("(max-width: 700px), (hover: none) and (pointer: coarse)").matches){
      // Mobile gets a short, compositor-friendly entrance, without repainting the viewport clip path.
      viewport.dataset.intro="mobile";
      const timer=setTimeout(()=>{viewport.dataset.intro="done";},420);
      return ()=>clearTimeout(timer);
    }
    const context=gsap.context(()=>{
      const logo=viewport.querySelector(".brand-logo");
      const header=viewport.querySelector(".site-header");
      const boxes=viewport.querySelectorAll(".brand-row > *");
      const stickers=viewport.querySelectorAll(".sticker");
      const player=viewport.querySelector(".player-wrap");
      // Set every starting pose before showing the first frame.
      const wipeOrigin=viewport.matches(".is-commissions,.is-about")?"50% 50dvh":"50% 50%";
      gsap.set(viewport,{clipPath:`circle(0vmax at ${wipeOrigin})`});
      if(logo)gsap.set(logo,{"--entrance-y":"55px","--entrance-scale":.96,opacity:0});
      if(header)gsap.set(header,{yPercent:-105,opacity:0});
      if(boxes.length)gsap.set(boxes,{"--entrance-y":"-30px",opacity:0});
      if(stickers.length)gsap.set(stickers,{"--entrance-scale":.25,opacity:0});
      if(player)gsap.set(player,{opacity:0});

      // Overlap the movements instead of waiting for each to finish.
      const intro=gsap.timeline({
        onComplete:()=>{viewport.dataset.intro="done";}
      });
      intro.to(viewport,{clipPath:`circle(150vmax at ${wipeOrigin})`,duration:.85,ease:"power3.inOut",clearProps:"clipPath"},0);
      if(logo)intro.to(logo,{"--entrance-y":"0px","--entrance-scale":1,opacity:1,duration:1.05,ease:"elastic.out(1,0.64)"},.36);
      if(header)intro.to(header,{yPercent:0,opacity:1,duration:.64,ease:"power3.out",clearProps:"transform,opacity"},.74);
      if(boxes.length)intro.to(boxes,{"--entrance-y":"0px",opacity:1,duration:.62,stagger:.075,ease:"back.out(1.7)"},.95);
      if(stickers.length)intro.to(stickers,{"--entrance-scale":1,opacity:1,duration:.36,stagger:.045,ease:"back.out(2.35)"},1.06);
      if(player)intro.to(player,{opacity:1,duration:.34,ease:"power2.out"},1.55);
      viewport.dataset.intro="running";
    },viewport);
    const stopForReducedMotion=()=>{
      if(reduced.matches){context.revert();viewport.dataset.intro="done";}
    };
    reduced.addEventListener("change",stopForReducedMotion);
    return ()=>{reduced.removeEventListener("change",stopForReducedMotion);context.revert();};
  },[]);
  // On scrollable content routes, reveal navigation on upward motion.
  useEffect(()=>{
    setHeaderHidden(false);
    if(path!=="/commissions" && path!=="/about")return;
    let lastY=Math.max(0,window.scrollY);
    let frame=0;
    const check=()=>{
      frame=0;
      const y=Math.max(0,window.scrollY);
      if(y<=8){setHeaderHidden(false);lastY=y;return;}
      const delta=y-lastY;
      // Accumulate small trackpad movements to avoid flickering on jitter.
      if(Math.abs(delta)<6)return;
      setHeaderHidden(delta>0);
      lastY=y;
    };
    const onScroll=()=>{if(!frame)frame=requestAnimationFrame(check);};
    window.addEventListener("scroll",onScroll,{passive:true});
    return ()=>{window.removeEventListener("scroll",onScroll);if(frame)cancelAnimationFrame(frame);};
  },[path]);
  return <>
  <svg aria-hidden="true" focusable="false" width="0" height="0" style={{position:"absolute"}}>
    <defs>
      <filter id="lettering-white-to-pink" colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".9464286" intercept=".030042"/><feFuncG type="linear" slope=".8058252" intercept=".037311"/><feFuncB type="linear" slope=".8324324" intercept=".046000"/></feComponentTransfer></filter>
      <filter id="lettering-white-to-blue" colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".6160714" intercept=".2153046"/><feFuncG type="linear" slope=".8883495" intercept=".0214544"/><feFuncB type="linear" slope=".8918919" intercept=".0296769"/></feComponentTransfer></filter>
    </defs>
  </svg>
  <div className="site-shell relative isolate overflow-hidden" onPointerOver={event=>{
    if(event.pointerType!=="mouse" && event.pointerType!=="pen")return;
    const target=event.target instanceof Element?event.target.closest(".commission-status,.commission-queue,.tagline,.flower-box"):null;
    if(target && !(event.relatedTarget instanceof Node && target.contains(event.relatedTarget)))playSfx("play");
  }}>
    <div className={`site-viewport${path==="/commissions"?" is-commissions":path==="/about"?" is-about":""}`} ref={viewportRef} data-intro="pending">
    <header className="site-header" data-scroll-hidden={(path==="/commissions"||path==="/about")&&headerHidden}>
      <nav aria-label="Main navigation" className="flex items-center justify-center">
        {links.map(([label,href])=><Link key={href} href={href} onClick={event=>{playSfx("video-game");wipe.navigate(event,href)}} aria-current={path===href?"page":undefined} className={path===href?"active":""}><span className="nav-label">{label}</span></Link>)}
      </nav>
    </header>
    {children}
    <div className="page-fade" aria-hidden="true" />
    <MusicPlayer key={playlistId+tracks.map(t=>t.id).join(",")} playlistId={playlistId} tracks={tracks} />
    </div>
    <footer className="site-footer">
      <div><FooterClock timezone={timezone} /></div>
      <div>Made with lots of love by <a href="https://helens.design" target="_blank" rel="noopener noreferrer">Helen</a></div>
    </footer>
  </div>
  <CursorTrail assets={trailAssets} />
  {wipe.overlay}
  </>
}
