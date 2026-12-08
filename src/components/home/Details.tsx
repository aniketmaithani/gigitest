"use client";

import Image from "next/image";
import { useRef } from "react";
import { animate, onScroll, useScene } from "@/components/motion/anime";
import type { Img } from "@/lib/catalog";
import styles from "./Details.module.css";

export type Detail = { phrase: string; img: Img; alt: string };

/**
 * "Luxury is found in the details" (verbatim from the About page). Each detail arrives
 * askew from alternating sides and squares up into a neat, fully legible list as it
 * reaches the middle of the screen — scroll-synced per row.
 */
export default function Details({ details }: { details: Detail[] }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, () => {
    const el = root.current!;
    el.querySelectorAll<HTMLElement>(`.${styles.row}`).forEach((row, i) => {
      const side = i % 2 ? 1 : -1;
      const sync = () => onScroll({ target: row, enter: "bottom top", leave: "55% center", sync: true });
      animate(row.querySelector(`.${styles.phrase}`)!, {
        x: { from: `${side * 22}vw` },
        rotate: { from: side * -5 },
        opacity: { from: 0.25 },
        ease: "outCubic",
        autoplay: sync(),
      });
      animate(row.querySelector(`.${styles.thumb}`)!, {
        x: { from: `${-side * 30}vw` },
        rotate: { from: side * 12 },
        scale: { from: 0.7 },
        ease: "outCubic",
        autoplay: sync(),
      });
    });
  });

  return (
    <section ref={root} className={styles.section} aria-labelledby="details-title">
      <header className={styles.head}>
        <p className="eyebrow">The house philosophy</p>
        <h2 id="details-title" className={styles.title}>
          At Gigi, we believe luxury is found in the details
        </h2>
      </header>
      <ol className={styles.list}>
        {details.map((d, i) => (
          <li key={i} className={styles.row}>
            <span className={styles.index} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className={styles.thumb}>
              <Image src={d.img.src} alt={d.alt} fill sizes="(max-width: 899px) 30vw, 14vw" />
            </span>
            <span className={styles.phrase}>{d.phrase}</span>
          </li>
        ))}
      </ol>
      <p className={styles.coda}>Every collection is curated to be timeless, distinctive, and made to be cherished for years to come.</p>
    </section>
  );
}
