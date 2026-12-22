"use client";
import {useEffect,useRef,useState,type PointerEvent,type KeyboardEvent} from "react";

import {playSfx} from "@/lib/sfx";

type Offset={x:number,y:number};
type Drag={pointerX:number,pointerY:number,origin:Offset,minX:number,maxX:number,minY:number,maxY:number,lastX:number};
let topLayer=5;

export default function DraggableSticker({id,label,src}:{id:string,label:string,src:string}) {
  const button=useRef<HTMLButtonElement>(null);
  const drag=useRef<Drag|null>(null);
  const [offset,setOffset]=useState<Offset>({x:0,y:0});
  const liveOffset=useRef<Offset>({x:0,y:0});
  const liveAngle=useRef(0);
  const frame=useRef(0);
  function paint() {
    frame.current=0;
    const el=button.current;
    if(!el)return;
    el.style.translate=`${liveOffset.current.x}px ${liveOffset.current.y}px`;
    el.style.setProperty("--drag-angle",`${liveAngle.current}deg`);
  }
  useEffect(()=>()=>{if(frame.current)cancelAnimationFrame(frame.current);},[]);
  const [lifting,setLifting]=useState(false);
  const [stack,setStack]=useState(3);
  const [drop,setDrop]=useState(0);
  function constrain(next:Offset):Offset {
    const el=button.current,stage=el?.parentElement;
    if(!el||!stage)return next;
    const maxX=stage.clientWidth-el.offsetLeft-el.offsetWidth;
    const maxY=stage.clientHeight-el.offsetTop-el.offsetHeight;
    return {x:Math.max(-el.offsetLeft,Math.min(next.x,maxX)),y:Math.max(0-el.offsetTop,Math.min(next.y,maxY))};
  }
  function start(e:PointerEvent<HTMLButtonElement>){
    if(e.button!==0||!e.isPrimary)return;
    const stage=e.currentTarget.parentElement;
    if(!stage)return;
    e.preventDefault();
    // Pointer dragging should not trigger the keyboard-only focus outline.
    e.currentTarget.blur();
    e.currentTarget.setPointerCapture(e.pointerId);
    const el=e.currentTarget;
    liveOffset.current=offset;
    liveAngle.current=-3;
    drag.current={pointerX:e.clientX,pointerY:e.clientY,origin:offset,minX:-el.offsetLeft,maxX:stage.clientWidth-el.offsetLeft-el.offsetWidth,minY:-el.offsetTop,maxY:stage.clientHeight-el.offsetTop-el.offsetHeight,lastX:e.clientX};
    setStack(++topLayer);setLifting(true);
    playSfx("pop");
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current;if(!d)return;
    liveOffset.current={
      x:Math.max(d.minX,Math.min(d.maxX,d.origin.x+e.clientX-d.pointerX)),
      y:Math.max(d.minY,Math.min(d.maxY,d.origin.y+e.clientY-d.pointerY)),
    };
    liveAngle.current=Math.max(-9,Math.min(9,(e.clientX-d.lastX)*0.75));
    if(!frame.current)frame.current=requestAnimationFrame(paint);
    d.lastX=e.clientX;
  }
  function finish(e:PointerEvent<HTMLButtonElement>){
    if(!drag.current)return;
    drag.current=null;
    if(frame.current)cancelAnimationFrame(frame.current);
    liveAngle.current=0;paint();
    setOffset(liveOffset.current);setLifting(false);setDrop(n=>n+1);
    playSfx("blop");
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function keyMove(e:KeyboardEvent<HTMLButtonElement>){
    const step=e.shiftKey?30:8;
    const delta:Record<string,Offset>={ArrowLeft:{x:-step,y:0},ArrowRight:{x:step,y:0},ArrowUp:{x:0,y:-step},ArrowDown:{x:0,y:step}};
    if(e.key==="Home"){e.preventDefault();setOffset({x:0,y:0});return}
    const d=delta[e.key];if(!d)return;
    e.preventDefault();setStack(++topLayer);setOffset(o=>constrain({x:o.x+d.x,y:o.y+d.y}));
  }
  return <button ref={button} type="button" aria-label={label+", drag to move or use arrow keys; Home resets"} className={`sticker sticker-${id} ${lifting?"is-lifting":""}`} style={{translate:`${offset.x}px ${offset.y}px`,zIndex:stack,"--drag-angle":"0deg"} as React.CSSProperties}
    onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onKeyDown={keyMove}>
    <span key={drop} className={`sticker-paper ${drop?"has-landed":""}`}>
      <img src={`/assets/${src}`} alt="" draggable={false} decoding="async"/>
    </span>
  </button>
}
