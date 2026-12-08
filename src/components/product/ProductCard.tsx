import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import ClipReveal from "@/components/motion/ClipReveal";
import { addToBagUrl, priceLabel, type Product } from "@/lib/catalog";
import styles from "./ProductCard.module.css";

type Props = { product: Product; sizes: string; delay?: number; className?: string };

/** Product frames always use the photograph's own aspect ratio: packshots are never cropped. */
export default function ProductCard({ product: p, sizes, delay = 0, className }: Props) {
  const [first, second] = p.images;
  const ratio = `${first.w} / ${first.h}`;
  const single = p.variants.length === 1 ? p.variants[0] : null;
  return (
    <article className={`${styles.card} ${className ?? ""}`}>
      <Link href={`/products/${p.handle}`} className={styles.media} data-cursor="View" aria-label={p.title}>
        <ClipReveal className={styles.frame} delay={delay}>
          <div style={{ aspectRatio: ratio, position: "relative" }}>
            <ViewTransition name={`product-${p.handle}`} share="morph">
              <Image src={first.src} alt={first.alt || p.title} fill sizes={sizes} className={styles.primary} />
            </ViewTransition>
            {second && Math.abs(second.w / second.h - first.w / first.h) < 0.02 && (
              <Image src={second.src} alt="" fill sizes={sizes} className={styles.secondary} aria-hidden="true" />
            )}
          </div>
        </ClipReveal>
      </Link>
      <div className={styles.info}>
        <h3 className={styles.name}>
          <Link href={`/products/${p.handle}`}>{p.title}</Link>
        </h3>
        <p className={styles.price}>{priceLabel(p)}</p>
        <div className={styles.actions}>
          {!p.available ? (
            <span className={styles.sold}>Sold out</span>
          ) : single ? (
            <a href={addToBagUrl(single.id)} className={styles.add}>
              Add to bag<span className="sr-only">: {p.title}</span>
            </a>
          ) : (
            <Link href={`/products/${p.handle}`} className={styles.add}>
              Choose {p.optionName?.toLowerCase() ?? "option"}
              <span className="sr-only">: {p.title}</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
