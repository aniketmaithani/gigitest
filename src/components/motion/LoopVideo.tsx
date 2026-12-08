"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery, useSaveData } from "./useMediaQuery";

type Props = {
  video?: { mp4: string; webm: string; poster: string; mp4Small?: string };
  /** still image used when there is no video or motion is reduced */
  fallback: string;
  className?: string;
  label?: string;
};

/** Ambient cinematic loop. Plays only while on screen; reduced-motion and
 *  Save-Data users get the still photograph. Decorative: hidden from AT. */
export default function LoopVideo({ video, fallback, className, label }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  // server render and reduced-motion / Data Saver users get the still photograph
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const saveData = useSaveData();
  const still = !video || reduce || saveData;

  useEffect(() => {
    const v = ref.current;
    if (!v || still) return;
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.05 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [still]);

  if (still || !video) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={video?.poster ?? fallback} alt={label ?? ""} className={className} aria-hidden={!label} />;
  }
  return (
    <video
      ref={ref}
      className={className}
      poster={video.poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    >
      {video.mp4Small && <source src={video.mp4Small} type="video/mp4" media="(max-width: 899px)" />}
      <source src={video.webm} type="video/webm" />
      <source src={video.mp4} type="video/mp4" />
    </video>
  );
}
