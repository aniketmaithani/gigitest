import Link from "next/link";
import { STORE } from "@/lib/catalog-client";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.mark} aria-hidden="true">
        Gigi
      </div>
      <div className={styles.cols}>
        <div>
          <h2 className={styles.h}>Visit</h2>
          <address>
            Ground &amp; Basement Floor
            <br />
            9713, 104/10, Khasra No. 433
            <br />
            MG Road, Opp. Pillar No. 96
            <br />
            Sultanpur, New Delhi 110030
          </address>
          <a
            className="text-link"
            href="https://maps.google.com/?q=Gigi+Luxury+Home+MG+Road+Sultanpur+New+Delhi"
            target="_blank"
            rel="noreferrer"
          >
            View on map
          </a>
        </div>
        <div>
          <h2 className={styles.h}>Speak with us</h2>
          <a href="tel:+919818803370">+91 98188 03370</a>
          <a href="tel:+918800366000">+91 88003 66000</a>
          <a href="mailto:sales@cgkdecor.com">sales@cgkdecor.com</a>
        </div>
        <div>
          <h2 className={styles.h}>Shop</h2>
          <Link href="/collections/new-arrivals">New arrivals</Link>
          <Link href="/collections/candles-fragrance">Candles &amp; fragrance</Link>
          <Link href="/collections/tabletop-barware">Tabletop &amp; barware</Link>
          <Link href="/collections/decor">Decor</Link>
          <Link href="/collections/lighting">Lighting</Link>
          <Link href="/collections/bath">Bath</Link>
        </div>
        <div>
          <h2 className={styles.h}>Care</h2>
          <a href={`${STORE}/pages/faq`}>FAQs</a>
          <a href={`${STORE}/policies/shipping-policy`}>Shipping</a>
          <a href={`${STORE}/policies/refund-policy`}>Returns &amp; exchanges</a>
          <a href={`${STORE}/policies/privacy-policy`}>Privacy</a>
          <a href={`${STORE}/policies/terms-of-service`}>Terms</a>
        </div>
      </div>
      <p className={styles.legal}>© {2026} Gigi Luxury Home, New Delhi</p>
    </footer>
  );
}
