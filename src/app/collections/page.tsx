import PageTransition from "@/components/motion/PageTransition";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import RevealText from "@/components/motion/RevealText";
import ClipReveal from "@/components/motion/ClipReveal";
import { allCollections, getCollection, HOUSE, productsIn } from "@/lib/catalog";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Collections" };

const SKIP = new Set(["all-products", "frontpage", "sale", "gifting", ...HOUSE]);

export default function CollectionsIndex() {
  const house = HOUSE.map((h) => getCollection(h)!).filter(Boolean);
  const rest = allCollections()
    .filter((c) => !SKIP.has(c.handle))
    .sort((a, b) => a.title.localeCompare(b.title) || b.products.length - a.products.length)
    .filter((c, i, arr) => i === 0 || arr[i - 1].title !== c.title);

  // Each collection is shown through a real product photograph from inside it.
  const cover = (h: string) => productsIn(h).find((p) => p.images.length)?.images[0];

  return (
    <PageTransition>
    <div className={styles.page}>
      <RevealText as="h1" className={styles.title} by="words" immediate>
        Collections
      </RevealText>

      <section className={styles.house} aria-label="The house">
        {house.map((c, i) => {
          const img = cover(c.handle);
          return (
            <Link key={c.handle} href={`/collections/${c.handle}`} className={styles.houseItem} data-cursor="Explore">
              {img && (
                <ClipReveal className={styles.houseImg} delay={i * 0.08}>
                  <Image src={img.src} alt="" fill sizes="(max-width: 899px) 45vw, 20vw" style={{ objectFit: "cover" }} />
                </ClipReveal>
              )}
              <span className={styles.houseName}>{c.title}</span>
              <span className={styles.houseCount}>{c.products.length}</span>
            </Link>
          );
        })}
      </section>

      <section className={styles.index} aria-labelledby="index-title">
        <h2 id="index-title" className={styles.indexTitle}>
          By piece
        </h2>
        <ul>
          {rest.map((c) => (
            <li key={c.handle}>
              <Link href={`/collections/${c.handle}`}>
                <span>{c.title}</span>
                <span className={styles.n}>{c.products.length}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </PageTransition>
  );
}
