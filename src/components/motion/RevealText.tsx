"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { animate, onScroll, splitText, stagger, useScene } from "./anime";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "lines" rises line by line from a mask; "words" word by word for shorter display copy */
  by?: "lines" | "words";
  delay?: number;
  /** play on mount instead of on scroll */
  immediate?: boolean;
  id?: string;
};

/**
 * Staggered masked typography reveal (anime.js splitText + onScroll). Plays once.
 * Text is split into clipped words only; "lines" mode groups the words by their rendered
 * line and starts each line together. (Word splits are stable — anime's line splitting
 * re-splits on resize, which is unnecessary for a reveal that plays once.)
 */
export default function RevealText({ as: Tag = "p", children, className, by = "lines", delay = 0, immediate, id }: Props) {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, () => {
    const el = ref.current!;
    const split = splitText(el, { words: { wrap: "clip" } });
    const words = split.words as HTMLElement[];
    const tops = [...new Set(words.map((w) => Math.round(w.offsetTop)))].sort((a, b) => a - b);
    const line = (w: HTMLElement) => tops.indexOf(Math.round(w.offsetTop));

    animate(words, {
      y: { from: "110%" },
      duration: 1300,
      ease: "outExpo",
      delay: by === "lines" ? (w: unknown) => delay * 1000 + line(w as HTMLElement) * 110 : stagger(45, { start: delay * 1000 }),
      autoplay: immediate ? true : onScroll({ target: el, enter: "88% top", repeat: false }),
    });
    el.style.visibility = "visible";
    return () => {
      el.style.visibility = "";
    };
  });

  return (
    <Tag ref={ref} className={className} id={id} data-reveal>
      {children}
    </Tag>
  );
}
