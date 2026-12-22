"use client";

import {useLayoutEffect,useRef,type MouseEvent} from "react";
import {useRouter} from "next/navigation";
import gsap from "gsap";

// Draw a broad, rounded ribbon in three continuous sweeps. For tall screens,
// transpose the path so the motion follows the longer viewport dimension.
function prepareStroke(svg:SVGSVGElement,path:SVGPathElement) {
  const w=window.innerWidth,h=window.innerHeight;
  const portrait=h>w;
  const a=portrait?h:w,b=portrait?w:h;
  const r=b*.30;
  const point=(x:number,y:number)=>portrait?`${y} ${x}`:`${x} ${y}`;
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
  path.setAttribute("d",[
    `M ${point(-r-28,b*.10)}`,
    `C ${point(a*.17,b*.02)} ${point(a*.65,b*.17)} ${point(a+r,b*.10)}`,
    `C ${point(a+r*2,b*.10)} ${point(a+r*2,b*.50)} ${point(a+r,b*.50)}`,
    `C ${point(a*.65,b*.42)} ${point(a*.25,b*.58)} ${point(-r,b*.50)}`,
    `C ${point(-r*2,b*.50)} ${point(-r*2,b*.90)} ${point(-r,b*.90)}`,
    `C ${point(a*.25,b*.84)} ${point(a*.66,b*.98)} ${point(a+r+28,b*.90)}`,
  ].join(" "));
  path.setAttribute("stroke-width",String(r*2));
  const length=path.getTotalLength();
  gsap.set(path,{strokeDasharray:`${length} ${length}`,strokeDashoffset:length});
  return length;
}

export function usePageWipe(pathname:string) {
  const router=useRouter();
  const svgRef=useRef<SVGSVGElement>(null);
  const strokeRef=useRef<SVGPathElement>(null);
  const mobileRef=useRef<HTMLDivElement>(null);
  const mobileRibbon=useRef<HTMLDivElement>(null);
  const mobileMode=useRef(false);
  const prefersMobile=()=>window.matchMedia("(max-width: 700px), (hover: none) and (pointer: coarse)").matches;
  const navigating=useRef(false);
  const covered=useRef(false);
  const length=useRef(0);
  const tween=useRef<gsap.core.Tween|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const previousPath=useRef(pathname);

  function finish() {
    if(timer.current){clearTimeout(timer.current);timer.current=null;}
    if(svgRef.current)svgRef.current.dataset.active="false";
    if(mobileRef.current)mobileRef.current.dataset.active="false";
    navigating.current=false;
    covered.current=false;
  }
  function uncover() {
    if(timer.current){clearTimeout(timer.current);timer.current=null;}
    if(mobileMode.current){
      if(!mobileRibbon.current){finish();return;}
      tween.current?.kill();
      tween.current=gsap.to(mobileRibbon.current,{yPercent:-100,duration:.34,ease:"power2.inOut",force3D:true,onComplete:finish});
      return;
    }
    if(!strokeRef.current){finish();return;}
    tween.current?.kill();
    tween.current=gsap.to(strokeRef.current,{
      strokeDashoffset:-length.current,duration:.62,ease:"power2.inOut",onComplete:finish,
    });
  }

  useLayoutEffect(()=>{
    if(previousPath.current===pathname)return;
    previousPath.current=pathname;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
      tween.current?.kill();finish();return;
    }
    if(navigating.current&&covered.current){uncover();return;}
    // Browser history navigation cannot be delayed; reveal the resulting
    // route with the same stroke rather than interrupting native history.
    mobileMode.current=prefersMobile();
    if(mobileMode.current && mobileRef.current && mobileRibbon.current){
      tween.current?.kill();navigating.current=true;covered.current=true;
      gsap.set(mobileRibbon.current,{y:0,yPercent:0,force3D:true});
      mobileRef.current.dataset.active="true";
      uncover();return;
    }
    const svg=svgRef.current,stroke=strokeRef.current;
    if(!svg||!stroke)return;
    tween.current?.kill();
    navigating.current=true;covered.current=true;
    length.current=prepareStroke(svg,stroke);
    gsap.set(stroke,{strokeDashoffset:0});
    svg.dataset.active="true";
    uncover();
  },[pathname]);

  useLayoutEffect(()=>()=>{
    tween.current?.kill();
    if(timer.current)clearTimeout(timer.current);
  },[]);

  function navigate(event:MouseEvent<HTMLAnchorElement>,href:string) {
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||href===pathname)return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    mobileMode.current=prefersMobile();
    if(mobileMode.current && mobileRef.current && mobileRibbon.current){
      event.preventDefault();
      if(navigating.current)return;
      navigating.current=true;covered.current=false;
      gsap.set(mobileRibbon.current,{y:0,yPercent:100,force3D:true});
      mobileRef.current.dataset.active="true";
      tween.current=gsap.to(mobileRibbon.current,{yPercent:0,duration:.32,ease:"power2.inOut",force3D:true,onComplete:()=>{
        covered.current=true;
        timer.current=setTimeout(uncover,4000);
        router.push(href);
      }});
      return;
    }
    const svg=svgRef.current,stroke=strokeRef.current;
    if(!svg||!stroke)return;
    event.preventDefault();
    if(navigating.current)return;
    navigating.current=true;covered.current=false;
    length.current=prepareStroke(svg,stroke);
    svg.dataset.active="true";
    tween.current=gsap.to(stroke,{
      strokeDashoffset:0,duration:.58,ease:"power2.inOut",onComplete:()=>{
        covered.current=true;
        // Fail open if navigation never completes (offline or route error).
        timer.current=setTimeout(uncover,4000);
        router.push(href);
      },
    });
  }

  return {navigate,overlay:<><svg ref={svgRef} className="page-wipe" data-active="false" aria-hidden="true" focusable="false">
    <path ref={strokeRef} fill="none" stroke="var(--paper-pink)" strokeLinecap="round" strokeLinejoin="round"/>
  </svg><div ref={mobileRef} className="mobile-page-slide" data-active="false" aria-hidden="true"><div ref={mobileRibbon}/></div></>};
}
