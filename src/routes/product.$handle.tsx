import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { productQuery, money } from "@/lib/shopify";
import { useCart } from "@/stores/cart";
export const Route = createFileRoute("/product/$handle")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(productQuery(params.handle));
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData: p }) => ({
    meta: [
      { title: p ? `${p.title} — The Locker Room` : "Jersey not found — The Locker Room" },
      { name: "description", content: p?.description ?? "Explore the football jersey collection." },
      { property: "og:title", content: p?.title ?? "The Locker Room" },
      { property: "og:description", content: p?.description ?? "Football jersey collection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(p?.images.nodes[0]
        ? [
            { property: "og:image", content: p.images.nodes[0].url },
            { name: "twitter:image", content: p.images.nodes[0].url },
          ]
        : []),
    ],
  }),
  component: Detail,
  notFoundComponent: () => (
    <div className="wrap section">
      <h1>That story is not in the locker.</h1>
      <p className="fineprint">This jersey does not exist in the current catalog.</p>
      <Link to="/shop" className="btn mt-6">
        Explore collections
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="wrap section">
      <h1>This jersey could not be loaded.</h1>
      <Link to="/shop" className="btn mt-6">
        Back to the collection
      </Link>
    </div>
  ),
});
function Detail() {
  const { handle } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQuery(handle));
  const [selected, setSelected] = useState("");
  const cart = useCart();
  if (!p) return null;
  const v =
    p.variants.nodes.find((v) => v.id === selected) ??
    (p.variants.nodes.length === 1 ? p.variants.nodes[0] : undefined);
  const image = p.images.nodes[0];
  return (
    <main className="wrap product-detail">
      {image ? (
        <img
          src={image.url}
          alt={image.altText ?? p.title}
          width={800}
          height={1000}
          fetchPriority="high"
        />
      ) : (
        <div className="product-photo">Product photography unavailable.</div>
      )}
      <div className="product-info">
        <Link to="/shop" className="eyebrow muted">
          ← BACK TO THE COLLECTION
        </Link>
        <h1>{p.title}</h1>
        <strong>
          {money(
            v?.price.amount ?? p.priceRange.minVariantPrice.amount,
            v?.price.currencyCode ?? p.priceRange.minVariantPrice.currencyCode,
          )}
        </strong>
        <p>{p.description}</p>
        <div className="variant-buttons">
          {p.variants.nodes.map((variant) => (
            <button
              key={variant.id}
              className={v?.id === variant.id ? "selected" : ""}
              disabled={!variant.availableForSale}
              onClick={() => setSelected(variant.id)}
            >
              {variant.title}
              {!variant.availableForSale ? " · Sold out" : ""}
            </button>
          ))}
        </div>
        <button
          className="btn full"
          disabled={!v?.availableForSale || cart.busy}
          onClick={() => {
            if (v) void cart.add(p, v);
          }}
        >
          {cart.busy
            ? "Adding…"
            : v?.availableForSale
              ? "Add to bag"
              : v
                ? "Sold out"
                : "Select a size"}{" "}
          <ArrowUpRight size={18} />
        </button>
        {cart.error && <p role="alert">{cart.error}</p>}
        <p className="fineprint">
          Shipping and taxes are calculated at Shopify checkout. Unique vintage units are limited to
          one.
        </p>
        <Link to="/guide/$slug" params={{ slug: "size" }} className="underlined-link">
          Size Guide <ArrowUpRight size={17} />
        </Link>
        <div>
          <Link to="/guide/$slug" params={{ slug: "authenticity" }} className="underlined-link">
            Authenticity Guide <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </main>
  );
}
