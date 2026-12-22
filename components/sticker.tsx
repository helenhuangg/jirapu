"use client";
import {useEffect,useRef,type PointerEvent,type KeyboardEvent} from "react";
import {playSfx} from "@/lib/sfx";

type Offset={x:number,y:number};
type Drag={pointerId:number,pointerX:number,pointerY:number,origin:Offset,minX:number,maxX:number,minY:number,maxY:number,lastX:number,touch:boolean};
let topLayer=5;

export default function DraggableSticker({id,label,src}:{id:string,label:string,src:string}) {
  const button=useRef<HTMLButtonElement>(null);
  const paper=useRef<HTMLSpanElement>(null);
  const drag=useRef<Drag|null>(null);
  const position=useRef<Offset>({x:0,y:0});
  const angle=useRef(0);
  const frame=useRef(0);
  const drop=useRef<Animation|null>(null);

  function paint() {
    frame.current=0;
    const el=button.current;
    if (!el) return;
    // Only change a single compositor transform per touch frame. No React
    // state, inherited CSS properties, layout queries or filters while moving.
    el.style.transform=`translate3d(${position.current.x}px,${position.current.y}px,0)`;
    if(drag.current && !drag.current.touch && paper.current)
      paper.current.style.setProperty("--drag-angle",`${angle.current}deg`);
  }
  useEffect(()=>()=>{if(frame.current)cancelAnimationFrame(frame.current);drop.current?.cancel();},[]);

  function bounds(el:HTMLButtonElement) {
    const stage=el.parentElement!;
    const left=el.offsetLeft,top=el.offsetTop;
    return {minX:-left,maxX:Math.max(-left,stage.clientWidth-left-el.offsetWidth),minY:-top,maxY:Math.max(-top,stage.clientHeight-top-el.offsetHeight)};
  }
  function start(e:PointerEvent<HTMLButtonElement>){
    if(e.button!==0||!e.isPrimary||drag.current)return;
    const el=e.currentTarget;
    if(!el.parentElement)return;
    e.preventDefault();el.blur();
    const touch=e.pointerType==="touch"||window.matchMedia("(max-width:700px), (hover:none) and (pointer:coarse)").matches;
    const limit=bounds(el);
    drop.current?.cancel();
    drag.current={pointerId:e.pointerId,pointerX:e.clientX,pointerY:e.clientY,origin:{...position.current},...limit,lastX:e.clientX,touch};
    el.setPointerCapture(e.pointerId);
    el.dataset.touch=String(touch);el.style.zIndex=String(++topLayer);
    el.classList.add("is-lifting");
    if(!touch)paper.current?.style.setProperty("--drag-angle","-3deg");
    playSfx("pop");
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current;if(!d||d.pointerId!==e.pointerId)return;
    position.current.x=Math.max(d.minX,Math.min(d.maxX,d.origin.x+e.clientX-d.pointerX));
    position.current.y=Math.max(d.minY,Math.min(d.maxY,d.origin.y+e.clientY-d.pointerY));
    if(!d.touch){angle.current=Math.max(-9,Math.min(9,(e.clientX-d.lastX)*.75));d.lastX=e.clientX}
    if(!frame.current)frame.current=requestAnimationFrame(paint);
  }
  function finish(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current;if(!d||d.pointerId!==e.pointerId)return;
    drag.current=null;
    if(frame.current)cancelAnimationFrame(frame.current);
    paint();
    const el=e.currentTarget;
    el.classList.remove("is-lifting");
    paper.current?.style.removeProperty("--drag-angle");
    if(paper.current && !window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
      drop.current=paper.current.animate([
        {transform:"scale(1.045)"},{transform:"scale(.98,1.012)",offset:.48},{transform:"scale(1)"}
      ],{duration:d.touch?190:310,easing:"cubic-bezier(.15,.65,.3,1)"});
    }
    playSfx("blop");
    if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
  }
  function keyMove(e:KeyboardEvent<HTMLButtonElement>){
    const step=e.shiftKey?30:8;
    const delta:Record<string,Offset>={ArrowLeft:{x:-step,y:0},ArrowRight:{x:step,y:0},ArrowUp:{x:0,y:-step},ArrowDown:{x:0,y:step}};
    if(e.key==="Home"){e.preventDefault();position.current={x:0,y:0};paint();return}
    const d=delta[e.key];if(!d||!e.currentTarget.parentElement)return;
    e.preventDefault();const b=bounds(e.currentTarget);
    position.current={x:Math.max(b.minX,Math.min(position.current.x+d.x,b.maxX)),y:Math.max(b.minY,Math.min(position.current.y+d.y,b.maxY))};
    e.currentTarget.style.zIndex=String(++topLayer);paint();
  }
  return <button ref={button} type="button" aria-label={label+", drag to move or use arrow keys; Home resets"} className={`sticker sticker-${id}`} style={{zIndex:3}}
    onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onKeyDown={keyMove}>
    <span ref={paper} className="sticker-paper">
      <img src={`/assets/${src}`} alt="" draggable={false} decoding="async"/>
    </span>
  </button>
}
