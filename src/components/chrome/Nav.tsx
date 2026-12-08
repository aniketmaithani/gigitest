"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { bagUrl } from "@/lib/catalog-client";
import styles from "./Nav.module.css";

type NavItem = { handle: string; title: string };

export default function Nav({ collections }: { collections: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  // pages that open on a full-bleed dark photograph get the light nav until scrolled
  // (the home page opens on ivory, so it uses the dark nav from the start)
  const overHero = pathname.startsWith("/collections/");

  // close the menu when the route changes (adjust state during render, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > window.innerHeight * (overHero ? 0.6 : 0.05));
      setHidden(y > last && y > 240);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overHero]);

  useEffect(() => {
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tone = open ? "light" : solid || !overHero ? "dark" : "light";

  return (
    <>
      <header
        className={styles.bar}
        data-tone={tone}
        data-solid={solid && !open}
        data-hidden={hidden && !open}
      >
        <button
          className={styles.menuBtn}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="site-menu"
        >
          <span className={styles.burger} data-open={open} aria-hidden="true">
            <i />
            <i />
          </span>
          <span>{open ? "Close" : "Menu"}</span>
        </button>

        <Link href="/" className={styles.logo} aria-label="Gigi Luxury Home, home">
          <span className={styles.wordmark}>Gigi</span>
          <span className={styles.sub}>Luxury Home</span>
        </Link>

        <nav className={styles.right} aria-label="Shop">
          <Link href="/collections/new-arrivals" className={styles.hideSm}>
            New arrivals
          </Link>
          <Link href="/#story" className={styles.hideSm}>
            Our story
          </Link>
          <a href={bagUrl}>Bag</a>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className={styles.menu}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className={styles.menuInner}>
              <ul className={styles.menuList}>
                {collections.map((c, i) => (
                  <motion.li
                    key={c.handle}
                    initial={{ y: reduce ? 0 : "110%", opacity: reduce ? 0 : 1 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: reduce ? 0 : "-60%", opacity: 0 }}
                    transition={{ duration: 0.9, delay: 0.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link href={`/collections/${c.handle}`}>{c.title}</Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                className={styles.menuAside}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.6, duration: 0.8 } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <Link href="/#story">Our story</Link>
                <Link href="/#visit">Visit us</Link>
                <a href="mailto:sales@cgkdecor.com">sales@cgkdecor.com</a>
                <a href="tel:+919818803370">+91 98188 03370</a>
                <p>
                  Ground &amp; Basement Floor, 9713, 104/10, Khasra No. 433, MG Road, Opp. Pillar No. 96, Sultanpur,
                  New Delhi 110030
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
