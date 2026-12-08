"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { animate, boxIn, createTimeline, onScroll, seeded, set, splitText, stagger, useScene, visible } from "@/components/motion/anime";
import type { Img } from "@/lib/catalog";
import styles from "./Arrange.module.css";

export type Tile = { handle: string; title: string; img: Img };

/** Where each piece lies on the "table" before it is put away, as fractions of the viewport
 *  (centre x, centre y, rotation, scale). The middle band is left clear for the headline. */
const TABLE: [number, number, number, number][] = [
  [0.07, 0.2, -14, 1.15],
  [0.25, 0.09, 9, 0.85],
  [0.84, 0.24, -8, 1.05],
  [0.95, 0.33, 15, 0.9],
  [0.04, 0.58, 7, 0.95],
  [0.97, 0.66, -11, 1.1],
  [0.12, 0.92, -6, 1.1],
  [0.33, 0.97, 12, 0.8],
  [0.62, 0.98, -15, 1],
  [0.86, 0.92, 8, 0.85],
  [0.8, 0.56, -4, 0.75],
  [0.68, 0.06, 18, 0.7],
];

/**
 * Opening scene. A scatter of Gigi pieces lies around the headline; as the visitor scrolls,
 * every piece glides, straightens and settles into an ordered grid, and the headline
 * makes room for it. Scroll-synced with anime.js (createTimeline + onScroll sync).
 */
export default function Arrange({ tiles }: { tiles: Tile[] }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, () => {
    const el = root.current!;
    const q = <T extends HTMLElement>(s: string) => Array.from(el.querySelectorAll<T>(s));
    const frame = el.querySelector<HTMLElement>(`.${styles.sticky}`)!;
    const lead = el.querySelector<HTMLElement>(`.${styles.lead}`)!;
    const title = el.querySelector<HTMLElement>(`.${styles.title}`)!;
    const items = visible(q<HTMLElement>(`.${styles.tile}`));
    const fw = frame.clientWidth;
    const fh = frame.clientHeight;
    const rnd = seeded(7);

    // measure the arranged layout, then express the scattered state as offsets from it
    const scatter = items.map((tile, i) => {
      const b = boxIn(tile, frame);
      const [fx, fy, rot, sc] = TABLE[i % TABLE.length];
      return { x: fx * fw - b.cx + rnd(-12, 12), y: fy * fh - b.cy + rnd(-12, 12), rotate: rot, scale: sc };
    });
    const lb = boxIn(lead, frame);
    const leadScale = Math.max(1, Math.min(1.55, (fw * 0.84) / lb.w));
    const leadFrom = { x: fw / 2 - lb.cx, y: fh * 0.5 - lb.cy };

    // first paint: the pieces land on the table, the headline rises word by word
    // (the pop-in scales the inner link, so it never competes with the scroll timeline's transforms)
    set(items, { opacity: 0 });
    animate(items, { opacity: 1, duration: 900, delay: stagger(70, { from: "random", start: 250 }), ease: "outQuad" });
    animate(items.map((t) => t.firstElementChild as HTMLElement), {
      scale: { from: 0.55 },
      duration: 1300,
      delay: stagger(70, { from: "random", start: 250 }),
      ease: "outBack(1.4)",
    });
    const split = splitText(title, { words: { wrap: "clip" } });
    animate(split.words, { y: { from: "105%" }, duration: 1400, delay: stagger(55, { start: 150 }), ease: "outExpo" });

    // scroll: scattered → arranged
    const tl = createTimeline({
      defaults: { ease: "linear" },
      autoplay: onScroll({ target: el, enter: "top top", leave: "bottom bottom", sync: true }),
    });
    tl.add(
      items,
      {
        x: { from: (_: unknown, i = 0) => scatter[i].x },
        y: { from: (_: unknown, i = 0) => scatter[i].y },
        rotate: { from: (_: unknown, i = 0) => scatter[i].rotate },
        scale: { from: (_: unknown, i = 0) => scatter[i].scale, to: 1 },
        duration: 620,
        ease: "inOutQuart",
        delay: stagger(26, { from: "center" }),
      },
      0
    )
      .add(lead, { x: { from: leadFrom.x }, y: { from: leadFrom.y }, scale: { from: leadScale }, duration: 560, ease: "inOutQuart" }, 0)
      .add(el.querySelector(`.${styles.cue}`)!, { opacity: { to: 0 }, duration: 90 }, 0)
      .add(el.querySelector(`.${styles.after}`)!, { opacity: { from: 0 }, y: { from: 28 }, duration: 220, ease: "outQuad" }, 620)
      .add(el.querySelector(`.${styles.coda}`)!, { opacity: { from: 0 }, y: { from: 12 }, duration: 160 }, 700)
      .add({ duration: 140 }, 860);

    return () => split.revert();
  });

  return (
    <section ref={root} className={styles.scene} aria-labelledby="arrange-title">
      <div className={styles.sticky}>
        <header className={styles.head}>
          <div className={styles.lead}>
            <p className="eyebrow">Gigi Luxury Home · New Delhi</p>
            <h1 id="arrange-title" className={styles.title}>
              Objects made for the everyday, and the memory of it.
            </h1>
          </div>
          <div className={styles.after}>
            <p className={styles.support}>
              From curated essentials to thoughtfully edited statement pieces, create the foundation for a timeless home
              with heirloom-quality goods.
            </p>
            <div className={styles.actions}>
              <Link href="/collections/new-arrivals" className="btn btn--solid">
                <span>Shop new arrivals</span>
              </Link>
              <Link href="/collections" className="text-link">
                Browse collections
              </Link>
            </div>
          </div>
        </header>

        <ul className={styles.grid} aria-label="A selection of pieces">
          {tiles.map((t, i) => (
            <li key={t.handle} className={styles.tile} data-extra={i >= 8 || undefined}>
              <Link href={`/products/${t.handle}`} data-cursor="View">
                <Image src={t.img.src} alt="" fill sizes="(max-width: 899px) 30vw, 16vw" preload={i < 6} />
                <span className={styles.name}>{t.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className={styles.coda} aria-hidden="true">
          Everything in its place
        </p>

        <p className={styles.cue} aria-hidden="true">
          <span>Scroll to arrange</span>
          <i />
        </p>
      </div>
    </section>
  );
}
