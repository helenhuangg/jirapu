"use client";

import {useLayoutEffect,useRef,type ReactNode} from "react";

export default function GalleryEntrance({children}:{children:ReactNode}) {
  const ref=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const root=ref.current;
    if(!root||typeof IntersectionObserver==="undefined"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const tiles=Array.from(root.querySelectorAll<HTMLElement>(".gallery-tile"));
    root.dataset.galleryMotion="on";
    const reveal=(tile:HTMLElement,index:number,initial=false)=>{
      tile.style.setProperty("--gallery-delay",`${(initial?350:0)+Math.min(index,5)*75}ms`);
      tile.dataset.entered="true";
    };
    const observer=new IntersectionObserver(entries=>{
      entries.filter(entry=>entry.isIntersecting).forEach((entry,index)=>{
        const tile=entry.target as HTMLElement;
        reveal(tile,index);
        observer.unobserve(tile);
      });
    },{threshold:0.01});
    let initialIndex=0;
    for(const tile of tiles){
      const rect=tile.getBoundingClientRect();
      if(rect.bottom>0&&rect.top<window.innerHeight)reveal(tile,initialIndex++,true);
      else observer.observe(tile);
    }
    return ()=>{
      observer.disconnect();
      delete root.dataset.galleryMotion;
      for(const tile of tiles){
        delete tile.dataset.entered;
        tile.style.removeProperty("--gallery-delay");
      }
    };
  },[]);
  return <main ref={ref} className="gallery-stage" aria-label="Gallery">{children}</main>;
}
