"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { addToBagUrl, formatPrice, storeProductUrl } from "@/lib/catalog-client";
import type { Variant } from "@/lib/catalog";
import styles from "./BuyPanel.module.css";

type Props = { handle: string; title: string; variants: Variant[]; optionName: string | null };

export default function BuyPanel({ handle, title, variants, optionName }: Props) {
  const firstAvailable = variants.find((v) => v.available) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable.id);
  const [qty, setQty] = useState(1);
  const id = useId();
  const reduce = useReducedMotion();
  const v = variants.find((x) => x.id === variantId) ?? firstAvailable;

  return (
    <div className={styles.panel}>
      <div className={styles.priceRow} aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={v.price}
            className={styles.price}
            initial={reduce ? false : { y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: "-100%", opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {formatPrice(v.price)}
          </motion.span>
        </AnimatePresence>
        {v.compareAt && v.compareAt > v.price && <s className={styles.compare}>{formatPrice(v.compareAt)}</s>}
      </div>

      {optionName && variants.length > 1 && (
        <fieldset className={styles.options}>
          <legend>{optionName}</legend>
          <div className={styles.optionList}>
            {variants.map((o) => (
              <label key={o.id} className={styles.option} data-selected={o.id === variantId} data-disabled={!o.available}>
                <input
                  type="radio"
                  name={`${id}-variant`}
                  value={o.id}
                  checked={o.id === variantId}
                  disabled={!o.available}
                  onChange={() => setVariantId(o.id)}
                />
                <span>{o.title}</span>
                {!o.available && <span className="sr-only"> (sold out)</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className={styles.buyRow}>
        <div className={styles.qty} role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={qty <= 1}>
            −
          </button>
          <output aria-live="polite">{qty}</output>
          <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity">
            +
          </button>
        </div>
        {v.available ? (
          <a className={`btn btn--solid ${styles.add}`} href={addToBagUrl(v.id, qty)}>
            <span>Add to bag</span>
            <span className="sr-only">: {title}</span>
          </a>
        ) : (
          <span className={styles.soldOut}>Sold out</span>
        )}
      </div>
      <a className={`text-link ${styles.store}`} href={storeProductUrl(handle)}>
        View on gigiluxuryhome.com
      </a>
    </div>
  );
}
