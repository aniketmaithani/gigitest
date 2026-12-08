"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { animate, createAnimatable } from "./anime";
import { useMediaQuery } from "./useMediaQuery";
import styles from "./Cursor.module.css";

/** Subtle desktop cursor: a small bronze point that opens into a labelled disc
 *  over elements carrying data-cursor="View" (or any label). Fine pointers only. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const enabled = fine && !reduce;
  // drop any hover label when the route changes under a still pointer
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setLabel(null);
  }

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const el = ref.current;
    const follow = createAnimatable(el, { x: 0, y: 0, duration: 450, ease: "out(3)" });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        follow.x(e.clientX, 0);
        follow.y(e.clientY, 0);
        animate(el, { opacity: 1, duration: 400 });
      }
      follow.x(e.clientX);
      follow.y(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(t ? t.dataset.cursor || "" : null);
    };
    const leave = () => animate(el, { opacity: 0, duration: 300 });
    const enter = () => animate(el, { opacity: 1, duration: 300 });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.removeEventListener("pointerenter", enter);
      follow.revert();
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ref} className={styles.cursor} data-active={label !== null} aria-hidden="true">
      <span className={styles.label}>{label}</span>
    </div>
  );
}
