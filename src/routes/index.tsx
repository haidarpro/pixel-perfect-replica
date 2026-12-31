import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight, ShieldCheck, Ruler, ScanLine, Plus } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import hero from "@/assets/locker-hero.asset.json";
import vintage from "@/assets/locker-vintage.asset.json";
import modern from "@/assets/locker-modern.asset.json";
import { productsQuery } from "@/lib/shopify";
import { ProductCard } from "@/components/product-card";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: [
      { title: "The Locker Room — Every Jersey Has a Story" },
      {
        name: "description",
        content:
          "A curated destination for football jerseys, vintage heritage and the love of the game.",
      },
      { property: "og:title", content: "The Locker Room — Every Jersey Has a Story" },
      { property: "og:description", content: "Football culture meets a timeless jersey archive." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: hero.url },
      { name: "twitter:image", content: hero.url },
    ],
  }),
  component: Home,
  errorComponent: () => (
    <div className="wrap section">
      <h1>The locker is temporarily unavailable.</h1>
      <Link to="/shop" className="btn">
        Browse collections
      </Link>
    </div>
  ),
});
function Home() {
  const { data } = useSuspenseQuery(productsQuery);
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" /> FOOTBALL CULTURE. TIMELESS STORIES.
          </div>
          <h1>
            EVERY
            <br />
            JERSEY HAS
            <br />A <span>STORY.</span>
          </h1>
          <p>
            Temukan jersey sepak bola original, dari rilisan
            <br className="desktop-break" /> terbaru hingga koleksi vintage penuh sejarah.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-light">
              Jelajahi Koleksi <ArrowUpRight size={19} />
            </Link>
            <Link to="/shop" search={{ collection: "Vintage Jerseys" }} className="text-link">
              Koleksi Vintage <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="hero-bottom">
            <span>THE BEAUTIFUL GAME. IN EVERY THREAD.</span>
            <span>01 — THE LOCKER ROOM</span>
          </div>
          <div className="pitch-lines" aria-hidden="true">
            <div />
          </div>
        </div>
        <div className="hero-image">
          <img
            src={hero.url}
            alt="Illustrative red and cream football jerseys hanging in a green locker room"
            width={1152}
            height={1440}
            fetchPriority="high"
          />
          <div className="image-caption">
            <span>THE HERITAGE EDIT</span>
            <span>ILLUSTRATIVE CAMPAIGN ↗</span>
          </div>
          <span className="photo-index">TLR / 001</span>
        </div>
      </section>
      <div className="manifesto wrap">
        <span>NOT JUST A SHIRT.</span>
        <p>
          A badge of belonging. A moment in history.
          <br />A story worth wearing.
        </p>
        <span className="manifesto-symbol" aria-hidden="true">
          ⊕
        </span>
      </div>
      <section className="wrap section collections-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow muted">01 / THE COLLECTIONS</span>
            <h2>
              FIND YOUR
              <br />
              COLLECTION.
            </h2>
          </div>
          <p>
            Dari era modern hingga legenda masa lalu.
            <br />
            Temukan cerita yang mewakili Anda.
          </p>
        </div>
        <div className="collection-grid">
          <Link
            to="/shop"
            search={{ collection: "Vintage Jerseys" }}
            className="collection-tile tile-vintage"
          >
            <img
              src={vintage.url}
              width={1152}
              height={1440}
              loading="lazy"
              alt="Illustrative cream vintage-style jersey on a wooden bench"
            />
            <div className="tile-label">
              <div>
                <span>THE TIMELESS GAME</span>
                <h3>Vintage Jerseys</h3>
              </div>
              <ArrowUpRight />
            </div>
          </Link>
          <Link
            to="/shop"
            search={{ collection: "Modern Jerseys" }}
            className="collection-tile tile-modern"
          >
            <img
              src={modern.url}
              width={1152}
              height={1440}
              loading="lazy"
              alt="Illustrative green pinstripe jersey in a modern locker room"
            />
            <div className="tile-label">
              <div>
                <span>THE NEXT CHAPTER</span>
                <h3>Modern Jerseys</h3>
              </div>
              <ArrowUpRight />
            </div>
          </Link>
          <Link
            to="/shop"
            search={{ collection: "Rare & Limited" }}
            className="collection-tile tile-rare"
          >
            <span className="eyebrow">FOR THE COLLECTORS</span>
            <div className="rare-number" aria-hidden="true">
              №<span>10</span>
            </div>
            <div className="tile-label">
              <h3>Rare & Limited</h3>
              <ArrowUpRight />
            </div>
          </Link>
          <Link to="/shop" search={{ collection: "New Arrivals" }} className="collection-small">
            <span>New Arrivals</span>
            <ArrowUpRight />
          </Link>
          <Link to="/shop" search={{ collection: "National Teams" }} className="collection-small">
            <span>National Teams</span>
            <ArrowUpRight />
          </Link>
        </div>
        <p className="fineprint">
          Collection photography is illustrative campaign imagery, not available inventory.
        </p>
      </section>
      <section className="arrivals-section">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow muted">02 / NEW ARRIVALS</span>
              <h2>
                FRESH FROM
                <br />
                THE LOCKER.
              </h2>
            </div>
            <Link to="/shop" search={{ collection: "New Arrivals" }} className="underlined-link">
              Lihat Semua Jersey <ArrowUpRight size={18} />
            </Link>
          </div>
          {data.products.length ? (
            <div className="product-grid">
              {data.products.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="home-empty">
              <div className="empty-graphic" aria-hidden="true">
                <Plus size={32} />
              </div>
              <div>
                <span className="eyebrow muted">THE NEXT STORY IS ON ITS WAY</span>
                <h3>
                  {data.error
                    ? "Koleksi belum dapat dimuat."
                    : "The locker is waiting for its first drop."}
                </h3>
                <p>
                  {data.error ??
                    "No products found. Katalog asli sedang dipersiapkan—belum ada jersey yang tersedia untuk dibeli."}
                </p>
              </div>
              <Link to="/shop" className="round-arrow" aria-label="Explore the catalog">
                <ArrowUpRight />
              </Link>
            </div>
          )}
        </div>
      </section>
      <section className="vintage-spotlight wrap">
        <div className="spotlight-image">
          <img
            src={vintage.url}
            alt="Illustrative vintage-inspired cream football jersey showing its textured fabric"
            width={1152}
            height={1440}
            loading="lazy"
          />
          <span>AN ILLUSTRATIVE STUDY IN FOOTBALL HERITAGE</span>
        </div>
        <div className="spotlight-copy">
          <span className="eyebrow">03 / THE VINTAGE SPOTLIGHT</span>
          <h2>
            MORE THAN
            <br />A JERSEY.
          </h2>
          <div className="spotlight-line" />
          <p>
            Jelajahi kembali era sepak bola melalui
            <br />
            koleksi vintage yang dikurasi.
          </p>
          <p className="spotlight-sub">
            The collars. The colours. The memories.
            <br />
            Some stories never get old.
          </p>
          <Link to="/shop" search={{ collection: "Vintage Jerseys" }} className="btn btn-light">
            Jelajahi Vintage <ArrowUpRight size={18} />
          </Link>
          <span className="spotlight-foot">FOOTBALL HERITAGE, NOT JUST FOOTBALL FASHION.</span>
        </div>
      </section>
      <section className="wrap section club-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow muted">04 / YOUR COLOURS</span>
            <h2>REPRESENT YOUR CLUB.</h2>
          </div>
          <ArrowUpRight size={30} />
        </div>
        <div className="club-empty">
          <p>
            Club and national team collections will appear here when the real catalog is available.
          </p>
          <Link to="/shop" className="underlined-link">
            Explore the collections <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section className="trust-section">
        <div className="wrap">
          <span className="eyebrow muted">05 / THE DETAILS MATTER</span>
          <h2>AUTHENTICITY COMES FIRST.</h2>
          <div className="trust-grid">
            {[
              {
                icon: ShieldCheck,
                n: "01",
                title: "Authenticity Verification",
                copy: "Kenali detail label, kode produk, jahitan, dan desain jersey. Bukan sertifikasi pihak ketiga.",
                slug: "authenticity",
                link: "Authenticity Guide",
              },
              {
                icon: ScanLine,
                n: "02",
                title: "Transparent Condition",
                copy: "Foto unit asli, penilaian kondisi, dan detail kekurangan harus menyertai setiap jersey vintage.",
                slug: "authenticity",
                link: "Our approach",
              },
              {
                icon: Ruler,
                n: "03",
                title: "Accurate Sizing",
                copy: "Temukan cara mengukur lebar dada dan panjang jersey. Ukuran aktual akan dicantumkan per produk.",
                slug: "size",
                link: "Size Guide",
              },
            ].map((t) => (
              <div key={t.n}>
                <div className="trust-top">
                  <t.icon size={28} strokeWidth={1.4} />
                  <span>{t.n}</span>
                </div>
                <h3>{t.title}</h3>
                <p>{t.copy}</p>
                <Link to="/guide/$slug" params={{ slug: t.slug }} className="underlined-link">
                  {t.link}
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="support-strip wrap">
        <div>
          <span className="eyebrow muted">HERE TO HELP</span>
          <h3>Off the pitch. By your side.</h3>
        </div>
        <div>
          {[
            ["shipping", "Shipping & Returns"],
            ["faq", "FAQ"],
            ["contact", "Contact Us"],
            ["tracking", "Track Order"],
          ].map(([slug, title]) => (
            <Link key={slug} to="/guide/$slug" params={{ slug: slug ?? "" }}>
              {title}
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
