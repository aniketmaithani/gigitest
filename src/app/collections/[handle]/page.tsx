import PageTransition from "@/components/motion/PageTransition";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import ProductCard from "@/components/product/ProductCard";
import RevealText from "@/components/motion/RevealText";
import LoopVideo from "@/components/motion/LoopVideo";
import { allCollections, getCollection, media, productsIn } from "@/lib/catalog";
import styles from "./page.module.css";

export function generateStaticParams() {
  return allCollections().map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const c = getCollection(handle);
  return c ? { title: c.title, description: c.description || `${c.title} from Gigi Luxury Home.` } : {};
}

/** Real brand photography for collection headers (brand covers on the live store are AI renders). */
const HEADER: Record<string, { video?: string; still: string }> = {
  "candles-fragrance": { video: "acorn-candle", still: "acorn" },
  "scented-candles": { video: "acorn-candle", still: "acorn" },
  "candles-diffusers": { video: "acorn-candle", still: "acorn" },
  "taper-pillar-candles": { video: "hero-tapers", still: "tapers" },
  decor: { video: "horse-console", still: "horse" },
  "decorative-sculptures-figurines": { video: "horse-console", still: "horse" },
  "tabletop-barware": { video: "napkin-ring", still: "ring" },
  "table-linen": { video: "napkin-ring", still: "ring" },
  drinkware: { video: "crystal-tumbler-b", still: "tumbler" },
  barware: { video: "crystal-tumbler-b", still: "tumbler" },
  bath: { still: "vanity" },
  "bath-accessories": { still: "vanity" },
  vases: { still: "proteas" },
  "centrepiece-bowls-trays": { still: "leafBowl" },
  "new-arrivals": { video: "petal-urli", still: "petals" },
  "best-sellers": { video: "hero-tapers", still: "tapers" },
  "all-products": { video: "hero-tapers", still: "tapers" },
};

export default async function CollectionPage({ params }: PageProps<"/collections/[handle]">) {
  const { handle } = await params;
  const c = getCollection(handle);
  if (!c) notFound();
  const products = productsIn(handle);
  const head = HEADER[handle];
  const still = head ? media.lifestyle[head.still]?.src : undefined;
  const video = head?.video ? media.video[head.video] : undefined;
  // no curated photography: frame the collection's first piece whole, never cropped
  const piece = !still ? products.find((p) => p.images.length)?.images[0] : undefined;

  return (
    <PageTransition>
      <header className={styles.head} data-plain={!still}>
        {still ? (
          <div className={styles.headMedia}>
            <LoopVideo video={video} fallback={still} className={styles.headVideo} />
          </div>
        ) : (
          piece && (
            <div className={styles.piece} style={{ aspectRatio: `${piece.w} / ${piece.h}` }}>
              <Image src={piece.src} alt={piece.alt} fill sizes="(max-width: 699px) 70vw, 30vw" preload />
            </div>
          )
        )}
        <div className={styles.headCopy}>
          <RevealText as="h1" className={styles.title} by="words" immediate>
            {c.title}
          </RevealText>
          <p className={styles.count}>{products.length} pieces</p>
        </div>
      </header>
      {c.description && <p className={styles.desc}>{c.description}</p>}
      <section className={styles.grid} aria-label={`${c.title} products`}>
        {products.map((p, i) => (
          <ProductCard
            key={p.handle}
            product={p}
            sizes="(max-width: 699px) 92vw, (max-width: 1199px) 45vw, 30vw"
            className={i % 5 === 0 ? styles.wide : undefined}
            delay={(i % 3) * 0.08}
          />
        ))}
      </section>
    </PageTransition>
  );
}
