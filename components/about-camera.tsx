"use client";

import { useState } from "react";
import { playSfx } from "@/lib/sfx";

// The additional artwork is temporary. Replace or extend this array when the
// final camera photographs arrive; the controls and transitions stay the same.
const photos = [
  { src: "/assets/about-photo.png", alt: "Jirapu Kei close-up illustration", fit: "cover" },
  { src: "/assets/commission-character.png", alt: "Jirapu Kei chibi illustration", fit: "contain" },
  { src: "/assets/character.png", alt: "Jirapu Kei character illustration", fit: "contain" },
] as const;

export default function AboutCamera() {
  const [view,setView] = useState({ index:0, direction:1, sequence:0 });
  const navigate = (direction:1|-1) => {
    playSfx("select");
    setView(old=>({
      index:(old.index+direction+photos.length)%photos.length,
      direction,
      sequence:old.sequence+1,
    }));
  };
  const photo=photos[view.index];
  return <figure className="about-camera">
    <div className="camera-body" role="group" aria-label="Camera photo carousel"
      onKeyDown={event=>{
        if (event.key==="ArrowLeft" || event.key==="ArrowUp") {event.preventDefault();navigate(-1);}
        if (event.key==="ArrowRight" || event.key==="ArrowDown") {event.preventDefault();navigate(1);}
      }}>
      <img className="camera-art" src="/assets/about-camera.png" width={484} height={477} alt="" draggable={false}/>
      <div className="camera-screen">
        <img key={view.sequence} src={photo.src} alt={photo.alt} draggable={false}
          className={view.sequence?"camera-photo camera-photo--changing":"camera-photo"}
          data-direction={view.direction===1?"next":"previous"} data-fit={photo.fit}/>
      </div>
      <button type="button" className="camera-control camera-up" aria-label="Previous picture" onClick={()=>navigate(-1)}/>
      <button type="button" className="camera-control camera-down" aria-label="Next picture" onClick={()=>navigate(1)}/>
      <button type="button" className="camera-control camera-left" aria-label="Previous picture" onClick={()=>navigate(-1)}/>
      <button type="button" className="camera-control camera-right" aria-label="Next picture" onClick={()=>navigate(1)}/>
      <button type="button" className="camera-control camera-set" aria-label="Advance picture" onClick={()=>navigate(1)}/>
      <span className="sr-only" aria-live="polite">Picture {view.index+1} of {photos.length}: {photo.alt}</span>
    </div>
    <figcaption className="camera-hint" data-hidden={view.sequence>0} aria-hidden={view.sequence>0}><img src="/assets/about-camera-hint.png" alt="press buttons to interact!" width={283} height={28} draggable={false}/></figcaption>
  </figure>;
}
