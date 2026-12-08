"use client";

import { useRef, type ReactNode } from "react";
import { animate, onScroll, useScene } from "./anime";

/** Wraps any block; on entering view it wipes in through a clip-path mask
 *  while its first image settles from a gentle over-scale. */
export default function ClipReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, () => {
    const el = ref.current!;
    const trigger = () => onScroll({ target: el, enter: "92% top", repeat: false });
    animate(el, {
      clipPath: { from: "inset(100% 0% 0% 0%)", to: "inset(0% 0% 0% 0%)" },
      duration: 1500,
      ease: "inOutExpo",
      delay: delay * 1000,
      autoplay: trigger(),
    });
    const img = el.querySelector("img");
    if (img) animate(img, { scale: { from: 1.2 }, duration: 2200, ease: "outExpo", delay: delay * 1000, autoplay: trigger() });
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
