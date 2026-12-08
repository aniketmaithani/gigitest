import data from "@/data/catalog.json";
import packshots from "@/data/packshots.json";
import { formatPrice } from "./catalog-client";
export { STORE, formatPrice, addToBagUrl, bagUrl, storeProductUrl } from "./catalog-client";

export type Img = { src: string; w: number; h: number; alt: string; source: string };
export type Variant = { id: number; title: string; price: number; compareAt: number | null; available: boolean };
export type Product = {
  handle: string;
  title: string;
  type: string;
  paragraphs: string[];
  details: string[];
  price: number;
  priceMax: number;
  available: boolean;
  variants: Variant[];
  optionName: string | null;
  images: Img[];
  collections: string[];
};
export type Collection = {
  handle: string;
  title: string;
  description: string;
  image: Img | null;
  products: string[];
};
export type Media = { lifestyle: Record<string, Img>; video: Record<string, { mp4: string; webm: string; poster: string; mp4Small?: string }> };

type Data = { products: Product[]; collections: Collection[]; media: Media };
const d = data as unknown as Data;

const byHandle = new Map(d.products.map((p) => [p.handle, p]));
const collByHandle = new Map(d.collections.map((c) => [c.handle, c]));

export const allProducts = () => d.products;
export const getProduct = (h: string) => byHandle.get(h);
export const getCollection = (h: string) => collByHandle.get(h);
export const allCollections = () => d.collections.filter((c) => c.products.length > 0);
export const media = d.media;

export function productsIn(handle: string, limit?: number): Product[] {
  const c = collByHandle.get(handle);
  if (!c) return [];
  const list = c.products.map((h) => byHandle.get(h)).filter((p): p is Product => !!p && p.images.length > 0);
  return typeof limit === "number" ? list.slice(0, limit) : list;
}

const packshotSet = new Set<string>(packshots as string[]);

/** Available products in a collection whose first image is a clean square studio packshot
 *  (see scripts/find_packshots.py). Used where products are laid out as uniform tiles. */
export function packshotsIn(handle: string, limit: number, skip = 0): Product[] {
  return productsIn(handle)
    .filter((p) => p.available && packshotSet.has(p.handle))
    .slice(skip, skip + limit);
}

/** The five house categories, in the order the brand presents them. */
export const HOUSE = ["decor", "candles-fragrance", "tabletop-barware", "lighting", "bath"] as const;

export function navCollections() {
  return [
    { handle: "new-arrivals", title: "New arrivals" },
    ...HOUSE.map((h) => ({ handle: h, title: collByHandle.get(h)?.title ?? h })),
    { handle: "best-sellers", title: "Best sellers" },
  ];
}

export function priceLabel(p: Product) {
  return p.priceMax > p.price ? `From ${formatPrice(p.price)}` : formatPrice(p.price);
}
