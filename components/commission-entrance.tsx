"use client";

import {useLayoutEffect,useRef,type ReactNode} from "react";

// Keep the content server-rendered, then animate only the visible elements.
// The observer is one-shot: scrolling back up never hides an already-read card.
export default function CommissionEntrance({children}:{children:ReactNode}) {
  const ref=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const root=ref.current;
    if(!root||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    if(typeof IntersectionObserver==="undefined")return;
    const targets=Array.from(root.querySelectorAll<HTMLElement>(
      ".commission-intro h1,.commission-status,.commission-queue,.commission-character-art,.commission-card"
    ));
    const enter=(el:HTMLElement)=>{el.dataset.entered="true";};
    // Start after the new route commits, while the rounded wipe is uncovering.
    // Delays are only applied to elements visible on entry.
    root.dataset.commissionMotion="on";
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target as HTMLElement;
        enter(el);
        observer.unobserve(el);
      }
    },{rootMargin:"0px 0px -5% 0px",threshold:.01});
    for(const el of targets){
      const rect=el.getBoundingClientRect();
      if(rect.top<window.innerHeight*.95&&rect.bottom>0){
        el.dataset.initial="true";
        enter(el);
      }else observer.observe(el);
    }
    // Reveal when keyboard navigation moves directly to a target.
    const showFocused=(event:FocusEvent)=>{
      const el=event.target instanceof HTMLElement?event.target.closest<HTMLElement>(
        ".commission-intro h1,.commission-status,.commission-queue,.commission-character-art,.commission-card"
      ):null;
      if(el&&root.contains(el)){enter(el);observer.unobserve(el);}
    };
    root.addEventListener("focusin",showFocused);
    return ()=>{
      observer.disconnect();
      root.removeEventListener("focusin",showFocused);
      delete root.dataset.commissionMotion;
      for(const el of targets){delete el.dataset.initial;delete el.dataset.entered;}
    };
  },[]);
  return <main className="commissions-stage" aria-label="Commissions" ref={ref}>{children}</main>;
}
