"use client";

import Image from "next/image";
import { useRef } from "react";
import { createTimeline, onScroll, seeded, splitText, stagger, useScene } from "@/components/motion/anime";
import type { Img } from "@/lib/catalog";
import styles from "./Statement.module.css";

/**
 * The brand belief. Its words start strewn across the screen and, with scroll, fall into
 * line one by one until the sentence reads plainly; then the two photographs slide into
 * their places beside it.
 */
export default function Statement({ left, right }: { left: Img; right: Img }) {
  const root = useRef<HTMLElement>(null);

  useScene(root, () => {
    const el = root.current!;
    const frame = el.querySelector<HTMLElement>(`.${styles.sticky}`)!;
    const quote = el.querySelector<HTMLElement>(`.${styles.quote}`)!;
    const fw = frame.clientWidth;
    const fh = frame.clientHeight;
    const rnd = seeded(23);
    const split = splitText(quote, { words: true });
    const words = split.words as HTMLElement[];
    const from = words.map(() => ({ x: rnd(-0.42, 0.42) * fw, y: rnd(-0.38, 0.38) * fh, r: rnd(-40, 40) }));

    createTimeline({
      defaults: { ease: "linear" },
      autoplay: onScroll({ target: el, enter: "top top", leave: "bottom bottom", sync: true }),
    })
      .add(
        words,
        {
          x: { from: (_: unknown, i = 0) => from[i].x },
          y: { from: (_: unknown, i = 0) => from[i].y },
          rotate: { from: (_: unknown, i = 0) => from[i].r },
          opacity: { from: 0.12 },
          duration: 420,
          ease: "inOutCubic",
          delay: stagger(18),
        },
        0
      )
      .add(el.querySelectorAll(`.${styles.photo}`), {
        x: { from: (_: unknown, i = 0) => (i === 0 ? "-120%" : "120%") },
        rotate: { from: (_: unknown, i = 0) => (i === 0 ? -8 : 8) },
        duration: 300,
        ease: "outCubic",
      }, 640)
      .add(el.querySelector(`.${styles.body}`)!, { opacity: { from: 0 }, y: { from: 24 }, duration: 220, ease: "outQuad" }, 700)
      .add({ duration: 120 }, 920);

    return () => split.revert();
  });

  return (
    <section ref={root} className={styles.scene} aria-labelledby="belief-title">
      <div className={styles.sticky}>
        <div className={`${styles.photo} ${styles.left}`}>
          <Image src={left.src} alt="A lit candle beside a silver acorn-lidded candle jar on a dark wood console" fill sizes="(max-width: 899px) 34vw, 18vw" />
        </div>
        <div className={`${styles.photo} ${styles.right}`}>
          <Image src={right.src} alt="A faceted silver horse sculpture on a marble base, styled on a console" fill sizes="(max-width: 899px) 34vw, 16vw" />
        </div>
        <div className={styles.copy}>
          <p className="eyebrow" id="belief-title">
            What we believe
          </p>
          <h2 className={styles.quote}>
            At Gigi, we believe a home is more than a place. It is a reflection of the life lived within it.
          </h2>
          <div className={styles.body}>
            <p className={styles.lead}>
              We curate timeless home décor and sensory objects that transform everyday spaces into memorable experiences.
            </p>
            <p>
              From handcrafted candles and home fragrances to sculptural vases, elegant lighting, decorative accents and
              thoughtfully designed serveware, every Gigi piece is created to bring warmth, character and quiet
              sophistication into your home.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
