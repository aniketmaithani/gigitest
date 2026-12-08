"use client";

import Image from "next/image";
import { useRef } from "react";
import { animate, onScroll, useScene } from "./anime";
import type { Img } from "@/lib/catalog";
import styles from "./RevealImage.module.css";

type Props = {
  img: Img;
  alt?: string;
  sizes: string;
  className?: string;
  /** clip-path reveal direction */
  from?: "bottom" | "top" | "left" | "right";
  /** parallax travel in % of the frame (0 disables) */
  parallax?: number;
  ratio?: string;
  priority?: boolean;
  delay?: number;
};

const CLIP = {
  bottom: "inset(100% 0% 0% 0%)",
  top: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
};

/** Image framed in a mask: reveals with a clip-path wipe and settles from a slight
 *  over-scale, then drifts with scroll for depth. */
export default function RevealImage({ img, alt, sizes, className, from = "bottom", parallax = 10, ratio, priority, delay = 0 }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useScene(frame, () => {
    const el = frame.current!;
    const enter = () => onScroll({ target: el, enter: "88% top", repeat: false });
    animate(el, { clipPath: { from: CLIP[from], to: "inset(0% 0% 0% 0%)" }, duration: 1600, ease: "inOutExpo", delay: delay * 1000, autoplay: enter() });
    animate(inner.current!, { scale: { from: 1.25, to: 1 }, duration: 2200, ease: "outExpo", delay: delay * 1000, autoplay: enter() });
    if (parallax) {
      animate(inner.current!, {
        y: { from: `${-parallax / 2}%`, to: `${parallax / 2}%` },
        ease: "linear",
        autoplay: onScroll({ target: el, enter: "bottom top", leave: "top bottom", sync: true }),
      });
    }
  });

  return (
    <div ref={frame} className={`${styles.frame} ${className ?? ""}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      <div ref={inner} className={styles.inner} style={{ inset: parallax ? `-${parallax / 2 + 1}% 0` : 0 }}>
        <Image src={img.src} alt={alt ?? img.alt} fill sizes={sizes} preload={priority} style={{ objectFit: "cover" }} />
      </div>
    </div>
  );
}
