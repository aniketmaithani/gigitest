"use client";

import Link from "next/link";
import { useRef } from "react";
import LoopVideo from "@/components/motion/LoopVideo";
import { createTimeline, onScroll, useScene } from "@/components/motion/anime";
import styles from "./Festive.module.css";

type Props = {
  video?: { mp4: string; webm: string; poster: string; mp4Small?: string };
  still: string;
};

/**
 * The festive edit. A small film card sits between the two halves of the line
 * "Light up / the little moments"; with scroll the halves part and the film opens to the
 * full screen, then the copy arrives on its own solid panel so it never sits on busy footage.
 */
export default function Festive({ video, still }: Props) {
  const root = useRef<HTMLElement>(null);

  useScene(root, (scope) => {
    if (!scope.matches.wide) return;
    const el = root.current!;
    const q = (s: string) => el.querySelector<HTMLElement>(`.${s}`)!;
    createTimeline({
      defaults: { ease: "linear" },
      autoplay: onScroll({ target: el, enter: "top top", leave: "bottom bottom", sync: true }),
    })
      .add(q(styles.frame), { clipPath: { from: "inset(24% 35% 24% 35%)", to: "inset(0% 0% 0% 0%)" }, duration: 600, ease: "inOutCubic" }, 80)
      .add(q(styles.film), { scale: { from: 1.3, to: 1 }, duration: 600, ease: "inOutCubic" }, 80)
      .add(q(styles.wordA), { x: { to: "-40%" }, opacity: { to: 0 }, duration: 420, ease: "inQuad" }, 80)
      .add(q(styles.wordB), { x: { to: "40%" }, opacity: { to: 0 }, duration: 420, ease: "inQuad" }, 80)
      .add(q(styles.panel), { x: { from: "-30%" }, opacity: { from: 0 }, duration: 220, ease: "outCubic" }, 700)
      .add({ duration: 80 }, 920);
  });

  return (
    <section ref={root} className={styles.scene} aria-labelledby="festive-title">
      <div className={styles.sticky}>
        <p className={styles.words} aria-hidden="true">
          <span className={styles.wordA}>Light up</span>
          <span className={styles.wordB}>the little moments</span>
        </p>
        <div className={styles.frame}>
          <div className={styles.film}>
            <LoopVideo video={video} fallback={still} className={styles.video} />
          </div>
        </div>
        <div className={styles.panel}>
          <p className="eyebrow">The festive edit</p>
          <h2 id="festive-title" className={styles.title}>
            Light up the little moments
          </h2>
          <p className={styles.text}>
            Elevate your home this festive season with our collection of scented candles, crafted to fill every corner with
            warmth, fragrance and a little everyday luxury.
          </p>
          <Link href="/collections/candles-fragrance" className="btn btn--light">
            <span>Explore candles &amp; fragrance</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
