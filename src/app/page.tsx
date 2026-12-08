import PageTransition from "@/components/motion/PageTransition";
import Arrange, { type Tile } from "@/components/home/Arrange";
import Statement from "@/components/home/Statement";
import Sort, { type Shelf } from "@/components/home/Sort";
import Deal, { type DealCard } from "@/components/home/Deal";
import Festive from "@/components/home/Festive";
import Details, { type Detail } from "@/components/home/Details";
import Closing from "@/components/home/Closing";
import {
  addToBagUrl,
  getCollection,
  getProduct,
  HOUSE,
  media,
  packshotsIn,
  priceLabel,
  productsIn,
  type Img,
  type Product,
} from "@/lib/catalog";

const L = media.lifestyle;
const V = media.video;

const tile = (p: Product): Tile => ({ handle: p.handle, title: p.title, img: p.images[0] });

/** Round-robin across lists so neighbouring tiles come from different collections. */
function interleave<T>(lists: T[][]): T[] {
  const out: T[] = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

/** A real product mood photograph (falls back to a lifestyle still). */
function productImage(handle: string, index: number, fallback: Img): Img {
  return getProduct(handle)?.images[index] ?? fallback;
}

export default function Home() {
  // Sorting scene: the first three packshots of each house collection.
  const shelves: Shelf[] = HOUSE.map((h) => {
    const c = getCollection(h)!;
    return { handle: h, title: c.title, count: c.products.length, pieces: packshotsIn(h, 3).map(tile) };
  });

  // Opening scene: twelve different pieces (none repeated from the shelves), mixed across collections.
  const hero = interleave([
    packshotsIn("decor", 3, 3),
    packshotsIn("candles-fragrance", 3, 3),
    packshotsIn("tabletop-barware", 2, 3),
    packshotsIn("lighting", 2, 3),
    packshotsIn("bath", 2, 4),
  ])
    .slice(0, 12)
    .map(tile);

  // Dealt cards: new arrivals photographed as square packshots, topped up from the full list.
  const fresh = packshotsIn("new-arrivals", 8);
  for (const p of productsIn("new-arrivals")) if (fresh.length < 8 && p.available && !fresh.includes(p)) fresh.push(p);
  const cards: DealCard[] = fresh.map((p) => ({
    handle: p.handle,
    title: p.title,
    img: p.images[0],
    price: priceLabel(p),
    addUrl: p.variants.length === 1 ? addToBagUrl(p.variants[0].id) : null,
    option: p.optionName,
  }));

  const details: Detail[] = [
    { phrase: "The richness of a fragrance,", img: productImage("ivory-handpainted-candle", 1, L.acornGreen),
      alt: "A hand-painted ivory scented candle, lit, on a stack of books" },
    { phrase: "the brilliance of finely crafted metalwork,", img: L.flowerNapkin, alt: "Silver flower napkin rings on charcoal linen" },
    { phrase: "the elegance of a silhouette,", img: L.carafe, alt: "A ribbed glass carafe with a gold band" },
    { phrase: "the warmth of candlelight,", img: productImage("spotlight-candle-sml-brown", 1, L.tapers),
      alt: "Two lit candles in marbled brown and ivory glass" },
    { phrase: "and the objects that become part of your everyday story.", img: L.coasters, alt: "Cut-glass coasters with a tumbler on a stone surface" },
  ];

  return (
    <PageTransition>
      <Arrange tiles={hero} />
      <Statement left={L.acorn} right={L.horse} />
      <Sort shelves={shelves} />
      <Deal cards={cards} />
      <Festive video={V["petal-urli"]} still={L.petals.src} />
      <Details details={details} />
      <Closing storyImg={L.ring} video={V["crystal-tumbler-b"]} still={L.tumbler.src} />
    </PageTransition>
  );
}
