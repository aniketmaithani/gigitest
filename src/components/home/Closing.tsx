import Link from "next/link";
import RevealText from "@/components/motion/RevealText";
import RevealImage from "@/components/motion/RevealImage";
import LoopVideo from "@/components/motion/LoopVideo";
import type { Img } from "@/lib/catalog";
import styles from "./Closing.module.css";

type Props = {
  storyImg: Img;
  video?: { mp4: string; webm: string; poster: string };
  still: string;
};

export default function Closing({ storyImg, video, still }: Props) {
  return (
    <>
      <section id="story" className={styles.story} aria-labelledby="story-title">
        <RevealImage
          img={storyImg}
          alt="A silver ginkgo-leaf napkin ring on natural linen, set on a gold-rimmed plate"
          sizes="(max-width: 899px) 90vw, 38vw"
          className={styles.storyImg}
          ratio="4 / 5"
          from="left"
        />
        <div className={styles.storyText}>
          <h2 id="story-title" className={`eyebrow ${styles.storyTitle}`}>
            Our story
          </h2>
          <RevealText className={styles.storyLead}>
            At Gigi, we create sensory homeware that fills your space with stories worth sharing.
          </RevealText>
          <RevealText className={styles.storyBody} delay={0.1}>
            Inspired by captivating stories from around the globe, Gigi harnesses the allure of musk, the sensation of
            tactility, and the magic of ambience to transport and evoke memories.
          </RevealText>
        </div>
      </section>

      <section id="visit" className={styles.closing} aria-labelledby="closing-title">
        <div className={styles.bg}>
          <LoopVideo video={video} fallback={still} className={styles.video} />
        </div>
        <div className={styles.content}>
          <RevealText as="h2" id="closing-title" className={styles.title} by="words">
            Bring home the objects that become part of your everyday story.
          </RevealText>
          <div className={styles.paths}>
            <div className={styles.path}>
              <h3>Shop</h3>
              <p>The newest arrivals and the pieces our clients return to most.</p>
              <Link href="/collections/new-arrivals" className="btn btn--light">
                <span>Shop new arrivals</span>
              </Link>
              <Link href="/collections/best-sellers" className="text-link">
                Best sellers
              </Link>
            </div>
            <div className={styles.path}>
              <h3>Browse</h3>
              <p>Decor, candles and fragrance, tabletop and barware, lighting and bath.</p>
              <Link href="/collections" className="btn btn--light">
                <span>Browse collections</span>
              </Link>
            </div>
            <div className={styles.path}>
              <h3>Visit or write to us</h3>
              <p>MG Road, Opp. Pillar No. 96, Sultanpur, New Delhi 110030</p>
              <a href="mailto:sales@cgkdecor.com" className="btn btn--light">
                <span>Email us</span>
              </a>
              <a href="tel:+919818803370" className="text-link">
                +91 98188 03370
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
