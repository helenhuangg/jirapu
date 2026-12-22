"use client";
import {useEffect,useRef,useSyncExternalStore,type KeyboardEvent} from "react";
import {playSfx} from "@/lib/sfx";
import type {HomeSticker} from "@/lib/content-defaults";

type Offset={x:number,y:number};
type Drag={pointerId:number,pointerX:number,pointerY:number,origin:Offset,minX:number,maxX:number,minY:number,maxY:number,lastX:number};
let topLayer=5;
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
const translation=(p:Offset)=>`translate3d(${p.x}px,${p.y}px,0)`;

const mobileQuery="(max-width:700px), (hover:none) and (pointer:coarse)";
function subscribeMobile(callback:()=>void){
  const media=window.matchMedia(mobileQuery);
  media.addEventListener("change",callback);
  return ()=>media.removeEventListener("change",callback);
}
const isMobile=()=>window.matchMedia(mobileQuery).matches;
const serverMobile=()=>false;

export default function DraggableSticker({id,label,src,mobileSrc,width,height}:HomeSticker) {
  const staticSticker=useSyncExternalStore(subscribeMobile,isMobile,serverMobile);
  const button=useRef<HTMLButtonElement>(null);
  const paper=useRef<HTMLSpanElement>(null);
  const drag=useRef<Drag|null>(null);
  const position=useRef<Offset>({x:0,y:0});
  const angle=useRef(0);
  const frame=useRef(0);
  const drop=useRef<Animation|null>(null);

  function paint(){
    frame.current=0;
    const el=button.current;
    if(!el)return;
    const d=drag.current;
    el.style.transform=translation(position.current);
    if(d&&paper.current)paper.current.style.setProperty("--drag-angle",`${angle.current}deg`);
  }

  function bounds(el:HTMLButtonElement){
    const stage=el.parentElement!;
    const left=el.offsetLeft,top=el.offsetTop;
    return {minX:-left,maxX:Math.max(-left,stage.clientWidth-left-el.offsetWidth),minY:-top,maxY:Math.max(-top,stage.clientHeight-top-el.offsetHeight)};
  }

  useEffect(()=>{
    const el=button.current;
    if(!el||staticSticker)return;
    const onStart=(e:PointerEvent)=>{
      if(e.pointerType==="touch"||isMobile()||e.button!==0||!e.isPrimary||drag.current||!el.parentElement)return;
      // Prevent native scrolling/selection only on a sticker; the page remains
      // normally scrollable everywhere else.
      if(e.cancelable)e.preventDefault();
      el.blur();
      const limit=bounds(el);
      drop.current?.cancel();
      angle.current=-3;
      drag.current={pointerId:e.pointerId,pointerX:e.clientX,pointerY:e.clientY,origin:{...position.current},...limit,lastX:e.clientX};
      el.setPointerCapture(e.pointerId);
      el.style.zIndex=String(++topLayer);
      el.classList.add("is-lifting");
      paint();
      playSfx("pop");
    };
    const onMove=(e:PointerEvent)=>{
      const d=drag.current;
      if(!d||d.pointerId!==e.pointerId)return;
      position.current.x=clamp(d.origin.x+e.clientX-d.pointerX,d.minX,d.maxX);
      position.current.y=clamp(d.origin.y+e.clientY-d.pointerY,d.minY,d.maxY);
      angle.current=clamp((e.clientX-d.lastX)*.75,-9,9);
      d.lastX=e.clientX;
      if(!frame.current)frame.current=requestAnimationFrame(paint);
    };
    const onFinish=(e:PointerEvent)=>{
      const d=drag.current;
      if(!d||d.pointerId!==e.pointerId)return;
      // Pointerup may contain a newer coordinate than the final pointermove.
      if(e.type==="pointerup"){
        position.current.x=clamp(d.origin.x+e.clientX-d.pointerX,d.minX,d.maxX);
        position.current.y=clamp(d.origin.y+e.clientY-d.pointerY,d.minY,d.maxY);
      }
      drag.current=null;
      if(frame.current)cancelAnimationFrame(frame.current);
      paint();
      el.classList.remove("is-lifting");
      paper.current?.style.removeProperty("--drag-angle");
      if(paper.current&&!window.matchMedia("(prefers-reduced-motion:reduce)").matches){
        drop.current=paper.current.animate([
          {transform:"scale(1.045)"},{transform:"scale(.98,1.012)",offset:.48},{transform:"scale(1)"}
        ],{duration:310,easing:"cubic-bezier(.15,.65,.3,1)"});
      }
      if(e.type==="pointerup")playSfx("blop");
      if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
    };
    el.addEventListener("pointerdown",onStart,{passive:false});
    el.addEventListener("pointermove",onMove,{passive:true});
    el.addEventListener("pointerup",onFinish,{passive:true});
    el.addEventListener("pointercancel",onFinish,{passive:true});
    el.addEventListener("lostpointercapture",onFinish,{passive:true});
    return ()=>{
      el.removeEventListener("pointerdown",onStart);
      el.removeEventListener("pointermove",onMove);
      el.removeEventListener("pointerup",onFinish);
      el.removeEventListener("pointercancel",onFinish);
      el.removeEventListener("lostpointercapture",onFinish);
      if(frame.current)cancelAnimationFrame(frame.current);
      drop.current?.cancel();
      drag.current=null;
      position.current={x:0,y:0};
    };
  },[staticSticker]);

  function keyMove(e:KeyboardEvent<HTMLButtonElement>){
    const step=e.shiftKey?30:8;
    const delta:Record<string,Offset>={ArrowLeft:{x:-step,y:0},ArrowRight:{x:step,y:0},ArrowUp:{x:0,y:-step},ArrowDown:{x:0,y:step}};
    if(e.key==="Home"){e.preventDefault();drop.current?.cancel();position.current={x:0,y:0};paint();return}
    const d=delta[e.key];if(!d||!e.currentTarget.parentElement)return;
    e.preventDefault();drop.current?.cancel();const b=bounds(e.currentTarget);
    position.current={x:clamp(position.current.x+d.x,b.minX,b.maxX),y:clamp(position.current.y+d.y,b.minY,b.maxY)};
    e.currentTarget.style.zIndex=String(++topLayer);paint();
  }

  const art=<span ref={paper} className="sticker-paper">
    <picture className="sticker-image" style={{aspectRatio:`${width} / ${height}`}}>
      {mobileSrc&&<source media={mobileQuery} srcSet={mobileSrc}/>}
      <img src={src} alt="" width={width} height={height} draggable={false} decoding="async"/>
    </picture>
  </span>;
  if(staticSticker)return <div aria-hidden="true" className={`sticker sticker-${id} sticker-static`} style={{zIndex:3}}>{art}</div>;
  return <button ref={button} type="button" aria-label={label+", drag to move or use arrow keys; Home resets"} className={`sticker sticker-${id}`} style={{zIndex:3}} onKeyDown={keyMove}>{art}</button>
}
