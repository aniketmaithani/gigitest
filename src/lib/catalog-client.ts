/** Browser-safe helpers (no catalogue data imported here). */
export const STORE = "https://gigiluxuryhome.com";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const formatPrice = (n: number) => `Rs. ${inr.format(n)}`;

/** Shopify cart permalinks on the live store: /cart/add keeps the existing bag intact. */
export const addToBagUrl = (variantId: number, qty = 1) => `${STORE}/cart/add?id=${variantId}&quantity=${qty}`;
export const bagUrl = `${STORE}/cart`;
export const storeProductUrl = (handle: string) => `${STORE}/products/${handle}`;
