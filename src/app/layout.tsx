import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Cursor from "@/components/motion/Cursor";
import Nav from "@/components/chrome/Nav";
import Footer from "@/components/chrome/Footer";
import { navCollections } from "@/lib/catalog";
import "./globals.css";

// Display: Cormorant Garamond — a calligraphic Garamond with sturdier strokes than a Didone,
// so headlines stay crisp on photographs and at mid sizes.
const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

// Text: Manrope — open apertures and a generous x-height for body copy, prices and labels.
const text = Manrope({
  variable: "--font-text",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Gigi Luxury Home — Sensory homeware, New Delhi",
    template: "%s — Gigi Luxury Home",
  },
  description:
    "Timeless home décor and sensory objects: handcrafted candles and home fragrance, sculptural vases, elegant lighting, decorative accents and serveware.",
};

export const viewport: Viewport = {
  themeColor: "#f4efe7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        <Cursor />
        <Nav collections={navCollections()} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
