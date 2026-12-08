"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createScope, type Scope } from "animejs";

export * from "animejs";

/** Media queries shared by every scene. Animations are only built when `motion` matches:
 *  reduced-motion visitors get the final, fully arranged and readable layout. */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  wide: "(min-width: 900px)",
} as const;

type Build = (scope: Scope) => void | (() => void);

/**
 * Builds an anime.js scene inside a Scope rooted at `root`.
 * - every animation, timeline, scroll observer and text split made in `build` is reverted on unmount
 * - the scene is rebuilt when a media query in MQ flips, and when the viewport width changes
 *   (scenes measure real layout in px, so they re-measure instead of scaling stale numbers)
 * - `root` gets `data-ready` once built, which CSS uses to hide pre-animation states only until JS runs
 */
export function useScene(root: RefObject<HTMLElement | null>, build: Build) {
  const buildRef = useRef(build);
  useEffect(() => {
    buildRef.current = build;
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const scope = createScope({ root: el, mediaQueries: MQ });
    scope.add((self) => {
      const s = self as Scope;
      if (!s.matches.motion) {
        el.dataset.ready = "static";
        return;
      }
      // mark ready first: CSS only hides pre-animation states while this is absent, and scenes
      // read computed styles (e.g. an opacity to animate to) while building
      el.dataset.ready = "true";
      const cleanup = buildRef.current(s);
      return () => {
        delete el.dataset.ready;
        if (typeof cleanup === "function") cleanup();
      };
    });

    let width = window.innerWidth;
    let timer: number | undefined;
    const onResize = () => {
      // ignore height-only changes (mobile URL bar) — they would restart scenes mid-scroll
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => scope.refresh(), 180);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
      scope.revert();
      delete el.dataset.ready;
    };
  }, [root]);
}

/** Deterministic pseudo-random sequence (mulberry32), so a scatter is the same on every visit. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return (min = 0, max = 1) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return min + r * (max - min);
  };
}

/** Element box relative to another element's box (unaffected by scroll position). */
export function boxIn(el: Element, frame: Element) {
  const a = el.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  return { x: a.left - f.left, y: a.top - f.top, w: a.width, h: a.height, cx: a.left - f.left + a.width / 2, cy: a.top - f.top + a.height / 2 };
}

/** Elements that are actually laid out (skips display:none responsive extras). */
export function visible<T extends HTMLElement>(list: Iterable<T>) {
  return Array.from(list).filter((el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed");
}
