"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { boxIn, createTimeline, onScroll, seeded, stagger, useScene, visible } from "@/components/motion/anime";
import type { Tile } from "./Arrange";
import styles from "./Sort.module.css";

export type Shelf = { handle: string; title: string; count: number; pieces: Tile[] };

/**
 * The five house collections. Pieces from all of them start shuffled together in one grid;
 * as the visitor scrolls, every piece travels to its own collection's column and the column
 * names appear above them. The DOM is already in sorted order, so links, focus order and
 * reduced-motion visitors always get the sorted layout.
 */
export default function Sort({ shelves }: { shelves: Shelf[] }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, () => {
    const el = root.current!;
    const frame = el.querySelector<HTMLElement>(`.${styles.sticky}`)!;
    const tiles = visible(el.querySelectorAll<HTMLElement>(`.${styles.tile}`));
    const boxes = tiles.map((t) => boxIn(t, frame));

    // a seeded shuffle that moves every piece (no tile starts in its own slot)
    const rnd = seeded(11);
    const order = tiles.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * i); // Sattolo's algorithm: a single cycle, so nothing stays put
      [order[i], order[j]] = [order[j], order[i]];
    }
    const from = tiles.map((_, i) => ({ x: boxes[order[i]].cx - boxes[i].cx, y: boxes[order[i]].cy - boxes[i].cy }));

    const states = el.querySelectorAll<HTMLElement>(`.${styles.state}`);
    createTimeline({
      defaults: { ease: "linear" },
      autoplay: onScroll({ target: el, enter: "top top", leave: "bottom bottom", sync: true }),
    })
      .add({ duration: 120 }, 0)
      .add(
        tiles,
        {
          x: { from: (_: unknown, i = 0) => from[i].x },
          y: { from: (_: unknown, i = 0) => from[i].y },
          duration: 420,
          ease: "inOutQuart",
          delay: stagger(16, { from: "random" }),
        },
        120
      )
      .add(
        tiles.map((t) => t.firstElementChild as HTMLElement),
        { scale: [1, 0.82, 1], duration: 420, ease: "inOutSine", delay: stagger(16, { from: "random" }) },
        120
      )
      .add(states[0], { opacity: { to: 0 }, y: { to: -10 }, duration: 80 }, 330)
      .add(states[1], { opacity: { from: 0, to: 1 }, y: { from: 10 }, duration: 80 }, 360)
      .add(el.querySelectorAll(`.${styles.shelfHead}`), { opacity: { from: 0 }, y: { from: 18 }, duration: 140, delay: stagger(30), ease: "outQuad" }, 690)
      .add({ duration: 120 }, 900);
  });

  return (
    <section ref={root} className={styles.scene} aria-labelledby="sort-title">
      <div className={styles.sticky}>
        <header className={styles.head}>
          <div>
            <p className="eyebrow">The collections</p>
            <h2 id="sort-title" className={styles.title}>
              Our curated collections
            </h2>
          </div>
          <div className={styles.aside}>
            <p>Inspired by stories, cultures, and the beauty found in everyday rituals.</p>
            <p className={styles.status} aria-hidden="true">
              <span className={styles.state}>Everything, together</span>
              <span className={styles.state}>Sorted by collection</span>
            </p>
          </div>
        </header>

        <div className={styles.board}>
          {shelves.map((s) => (
            <div key={s.handle} className={styles.shelf}>
              <Link href={`/collections/${s.handle}`} className={styles.shelfHead} data-cursor="Explore">
                <span className={styles.shelfName}>{s.title}</span>
                <span className={styles.shelfCount}>{s.count} pieces</span>
              </Link>
              <ul className={styles.pieces} aria-label={s.title}>
                {s.pieces.map((p, i) => (
                  <li key={p.handle} className={styles.tile} data-extra={i >= 3 || undefined}>
                    <Link href={`/products/${p.handle}`} data-cursor="View" aria-label={p.title}>
                      <Image src={p.img.src} alt="" fill sizes="(max-width: 899px) 20vw, 12vw" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
