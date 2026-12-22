"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const POOL_SIZE = 18;
const SPACING = 48;

export default function CursorTrail({ assets }: { assets: string[] }) {
  const [enabled,setEnabled] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 701px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return enabled ? <MouseTrail assets={assets} /> : null;
}

function MouseTrail({ assets }: { assets: string[] }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = layer.current;
    if (!container || !assets.length) return;
    const media = window.matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    const particles = Array.from(container.querySelectorAll<HTMLImageElement>("img"));
    let last: { x: number; y: number } | null = null;
    let slot = 0;
    let nextAsset = 0;
    let lastTime = 0;

    const emit = (x: number, y: number) => {
      const image = particles[slot];
      slot = (slot + 1) % particles.length;
      gsap.killTweensOf(image);
      image.src = assets[nextAsset++ % assets.length];
      const tilt = gsap.utils.random(-26, 26);
      gsap.set(image, { x, y, xPercent: -50, yPercent: -50, scale: .52, rotation: tilt, opacity: 0 });
      gsap.timeline()
        .to(image, { opacity: .92, scale: 1, duration: .22, ease: "back.out(2)" })
        .to(image, { y: y + 30, rotation: tilt + gsap.utils.random(-25, 25), scale: .34, opacity: 0, duration: .65, ease: "power2.in" }, .18);
    };
    const reset = () => { last = null; };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== "mouse" || event.buttons !== 0) {
        reset();
        return;
      }
      const x = event.clientX, y = event.clientY;
      if (!last) { last = { x, y }; return; }
      const distance = Math.hypot(x - last.x, y - last.y);
      const now = performance.now();
      if (distance < SPACING || now - lastTime < 38) return;
      // A bounded pool and spatial sampling keep fast movements smooth without
      // allocating new DOM elements or covering the site with particles.
      emit(x, y);
      last = { x, y };
      lastTime = now;
    };
    const onPreference = () => {
      reset();
      if (!media.matches) {
        gsap.killTweensOf(particles);
        gsap.set(particles, { opacity: 0 });
      }
    };
    // Decode each small local asset before the first trail movement.
    const preloads = assets.map(src => { const image = new Image(); image.src = src; return image; });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    media.addEventListener("change", onPreference);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", onPreference);
      gsap.killTweensOf(particles);
      preloads.length = 0;
    };
  }, [assets]);

  return <div ref={layer} className="cursor-trail" aria-hidden="true">
    {Array.from({ length: POOL_SIZE }, (_, index) =>
      <img key={index} src={assets[index % assets.length]} alt="" draggable={false} />
    )}
  </div>;
}
