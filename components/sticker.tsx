"use client";
import {useRef,useState,type PointerEvent,type KeyboardEvent} from "react";

import {playSfx} from "@/lib/sfx";

type Offset={x:number,y:number};
type Drag={pointerX:number,pointerY:number,origin:Offset,width:number,height:number,lastX:number};
let topLayer=5;

export default function DraggableSticker({id,label,src}:{id:string,label:string,src:string}) {
  const button=useRef<HTMLButtonElement>(null);
  const drag=useRef<Drag|null>(null);
  const [offset,setOffset]=useState<Offset>({x:0,y:0});
  const [angle,setAngle]=useState(0);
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
    drag.current={pointerX:e.clientX,pointerY:e.clientY,origin:offset,width:stage.clientWidth,height:stage.clientHeight,lastX:e.clientX};
    setStack(++topLayer);setLifting(true);setAngle(-3);
    playSfx("pop");
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current;if(!d)return;
    setOffset(constrain({x:d.origin.x+e.clientX-d.pointerX,y:d.origin.y+e.clientY-d.pointerY}));
    setAngle(Math.max(-9,Math.min(9,(e.clientX-d.lastX)*0.75)));
    d.lastX=e.clientX;
  }
  function finish(e:PointerEvent<HTMLButtonElement>){
    if(!drag.current)return;
    drag.current=null;setLifting(false);setAngle(0);setDrop(n=>n+1);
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
  return <button ref={button} type="button" aria-label={label+", drag to move or use arrow keys; Home resets"} className={`sticker sticker-${id} ${lifting?"is-lifting":""}`} style={{translate:`${offset.x}px ${offset.y}px`,zIndex:stack,"--drag-angle":`${angle}deg`} as React.CSSProperties}
    onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onKeyDown={keyMove}>
    <span key={drop} className={`sticker-paper ${drop?"has-landed":""}`}>
      <img src={`/assets/${src}`} alt="" draggable={false}/>
    </span>
  </button>
}
