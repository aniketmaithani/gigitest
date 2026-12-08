import PageTransition from "@/components/motion/PageTransition";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import ClipReveal from "@/components/motion/ClipReveal";
import ProductCard from "@/components/product/ProductCard";
import BuyPanel from "@/components/product/BuyPanel";
import { allProducts, getCollection, getProduct, HOUSE, productsIn, storeProductUrl } from "@/lib/catalog";
import styles from "./page.module.css";

export function generateStaticParams() {
  return allProducts().map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  const p = getProduct(handle);
  if (!p) return {};
  return {
    title: p.title,
    description: p.paragraphs[0]?.slice(0, 160),
    openGraph: { images: p.images[0] ? [{ url: p.images[0].src }] : [] },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const p = getProduct(handle);
  if (!p) notFound();

  const home = p.collections.find((c) => (HOUSE as readonly string[]).includes(c));
  const homeColl = home ? getCollection(home) : undefined;
  const sub = p.collections
    .map((h) => getCollection(h))
    .find((c) => c && !(HOUSE as readonly string[]).includes(c.handle) && !["all-products", "new-arrivals", "best-sellers", "frontpage"].includes(c.handle));
  const related = productsIn(sub?.handle ?? home ?? "all-products").filter((x) => x.handle !== p.handle).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.paragraphs.join(" "),
    image: p.images.map((i) => i.src),
    brand: { "@type": "Brand", name: "Gigi Luxury Home" },
    offers: p.variants.map((v) => ({
      "@type": "Offer",
      name: v.title,
      price: v.price.toFixed(2),
      priceCurrency: "INR",
      availability: v.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: storeProductUrl(p.handle),
    })),
  };

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className={styles.layout}>
        <div className={styles.gallery}>
          {p.images.map((img, i) => (
            <ClipReveal key={img.src} className={styles.shot} delay={i === 0 ? 0 : 0.05}>
              <div className={styles.shotInner} style={{ aspectRatio: `${img.w} / ${img.h}` }}>
                {i === 0 ? (
                  <ViewTransition name={`product-${p.handle}`} share="morph">
                    <Image src={img.src} alt={img.alt || p.title} fill sizes="(max-width: 899px) 100vw, 58vw" preload style={{ objectFit: "cover" }} />
                  </ViewTransition>
                ) : (
                  <Image src={img.src} alt={img.alt || `${p.title}, view ${i + 1}`} fill sizes="(max-width: 899px) 100vw, 58vw" style={{ objectFit: "cover" }} />
                )}
              </div>
            </ClipReveal>
          ))}
        </div>

        <aside className={styles.panel}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href="/collections">Collections</Link>
            {homeColl && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/collections/${homeColl.handle}`}>{homeColl.title}</Link>
              </>
            )}
            {sub && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/collections/${sub.handle}`}>{sub.title}</Link>
              </>
            )}
          </nav>
          <h1 className={styles.title}>{p.title}</h1>
          <BuyPanel handle={p.handle} title={p.title} variants={p.variants} optionName={p.optionName} />
          <div className={styles.copy}>
            {p.paragraphs.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            {p.details.length > 0 && (
              <ul className={styles.details}>
                {p.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </div>
          <p className={styles.help}>
            Questions about this piece? Write to <a href="mailto:sales@cgkdecor.com">sales@cgkdecor.com</a> or call{" "}
            <a href="tel:+919818803370">+91 98188 03370</a>.
          </p>
        </aside>
      </div>

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <h2 id="related-title" className={styles.relatedTitle}>
            Alongside it
          </h2>
          <div className={styles.relatedGrid}>
            {related.map((r, i) => (
              <ProductCard key={r.handle} product={r} sizes="(max-width: 899px) 45vw, 22vw" delay={i * 0.08} />
            ))}
          </div>
        </section>
      )}
    </PageTransition>
  );
}
