"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { animate, boxIn, createTimeline, onScroll, seeded, stagger, useScene } from "@/components/motion/anime";
import type { Img } from "@/lib/catalog";
import styles from "./Deal.module.css";

export type DealCard = {
  handle: string;
  title: string;
  img: Img;
  price: string;
  /** set when the product has a single variant: "Add to bag" goes straight to the store cart */
  addUrl: string | null;
  option: string | null;
};

/**
 * New arrivals, dealt like a hand of cards: on wide screens the pieces start as one neat
 * stack in the middle and, with scroll, are dealt one by one into their places, then their
 * names and prices appear. Phones get a simple staggered reveal (there is no room to pin).
 */
export default function Deal({ cards }: { cards: DealCard[] }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (scope) => {
    const el = root.current!;
    const items = Array.from(el.querySelectorAll<HTMLElement>(`.${styles.card}`));
    const infos = items.map((c) => c.querySelector<HTMLElement>(`.${styles.info}`)!);

    if (!scope.matches.wide) {
      animate(items, {
        opacity: { from: 0 },
        y: { from: 40 },
        duration: 1100,
        ease: "outExpo",
        delay: stagger(90),
        autoplay: onScroll({ target: el.querySelector(`.${styles.grid}`)!, enter: "85% top", repeat: false }),
      });
      return;
    }

    const board = el.querySelector<HTMLElement>(`.${styles.grid}`)!;
    const bb = board.getBoundingClientRect();
    const rnd = seeded(5);
    const from = items.map((c) => {
      const media = c.querySelector(`.${styles.media}`)!;
      const b = boxIn(media, board);
      return { x: bb.width / 2 - b.cx, y: bb.height / 2 - b.cy, r: rnd(-9, 9) };
    });
    items.forEach((c, i) => (c.style.zIndex = String(items.length - i)));

    createTimeline({
      defaults: { ease: "linear" },
      autoplay: onScroll({ target: el, enter: "top top", leave: "bottom bottom", sync: true }),
    })
      .add({ duration: 80 }, 0)
      .add(
        items,
        {
          x: { from: (_: unknown, i = 0) => from[i].x },
          y: { from: (_: unknown, i = 0) => from[i].y },
          rotate: { from: (_: unknown, i = 0) => from[i].r },
          duration: 300,
          ease: "inOutCubic",
          delay: stagger(62),
        },
        80
      )
      .add(infos, { opacity: { from: 0 }, y: { from: 12 }, duration: 120, delay: stagger(40), ease: "outQuad" }, 640)
      .add({ duration: 100 }, 900);

    return () => items.forEach((c) => (c.style.zIndex = ""));
  });

  return (
    <section ref={root} className={styles.scene} aria-labelledby="deal-title">
      <div className={styles.sticky}>
        <header className={styles.head}>
          <div>
            <p className="eyebrow">Just arrived</p>
            <h2 id="deal-title" className={styles.title}>
              New to the house
            </h2>
          </div>
          <div className={styles.aside}>
            <p>The latest pieces to join the collection, from centrepiece bowls to scented candles and vases.</p>
            <Link href="/collections/new-arrivals" className="text-link">
              View all new arrivals
            </Link>
          </div>
        </header>
        <div className={styles.grid}>
          {cards.map((c) => (
            <article key={c.handle} className={styles.card}>
              <Link href={`/products/${c.handle}`} className={styles.media} data-cursor="View" aria-label={c.title}>
                <Image src={c.img.src} alt={c.img.alt || c.title} fill sizes="(max-width: 899px) 46vw, 20vw" />
              </Link>
              <div className={styles.info}>
                <h3 className={styles.name}>
                  <Link href={`/products/${c.handle}`}>{c.title}</Link>
                </h3>
                <p className={styles.price}>{c.price}</p>
                {c.addUrl ? (
                  <a href={c.addUrl} className={styles.add}>
                    Add to bag<span className="sr-only">: {c.title}</span>
                  </a>
                ) : (
                  <Link href={`/products/${c.handle}`} className={styles.add}>
                    Choose {c.option?.toLowerCase() ?? "option"}
                    <span className="sr-only">: {c.title}</span>
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
