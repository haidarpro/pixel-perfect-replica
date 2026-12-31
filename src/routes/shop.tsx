import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { ArrowUpRight, SlidersHorizontal, ShoppingBag } from "lucide-react";
import { productsQuery } from "@/lib/shopify";
import { collections } from "@/components/store-layout";
import { ProductCard } from "@/components/product-card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
const schema = z.object({
  collection: z.string().optional(),
  q: z.string().optional(),
  sort: z.string().optional(),
  size: z.string().optional(),
  brand: z.string().optional(),
  condition: z.string().optional(),
  season: z.string().optional(),
  club: z.string().optional(),
  availability: z.string().optional(),
});
export const Route = createFileRoute("/shop")({
  validateSearch: schema,
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: [
      { title: "Shop the Collections — The Locker Room" },
      {
        name: "description",
        content: "Explore football jersey collections, modern releases and vintage heritage.",
      },
      { property: "og:title", content: "Shop the Collections — The Locker Room" },
      { property: "og:description", content: "Find the jersey that tells your story." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
  errorComponent: () => (
    <div className="wrap section">
      <h1>The collection could not load.</h1>
      <Link to="/shop" className="btn">
        Try again
      </Link>
    </div>
  ),
});
function Shop() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, refetch } = useSuspenseQuery(productsQuery);
  const [filters, setFilters] = useState(false);
  const [draft, setDraft] = useState(s.q ?? "");
  const products = data.products.filter(
    (p) =>
      (!s.q ||
        `${p.title} ${p.vendor} ${p.description}`.toLowerCase().includes(s.q.toLowerCase())) &&
      (!s.collection ||
        s.collection === "New Arrivals" ||
        p.tags.some((t) => t.toLowerCase() === s.collection?.toLowerCase()) ||
        p.productType.toLowerCase() === s.collection.toLowerCase()) &&
      (!s.brand || p.vendor === s.brand) &&
      (!s.size ||
        p.variants.nodes.some((v) =>
          v.selectedOptions.some((o) => o.name.toLowerCase() === "size" && o.value === s.size),
        )) &&
      (!s.condition || p.tags.includes(s.condition)) &&
      (!s.season || p.tags.includes(s.season)) &&
      (!s.club || p.tags.includes(s.club)) &&
      (!s.availability ||
        p.variants.nodes.some((v) => v.availableForSale) === (s.availability === "Available")),
  );
  if (s.sort === "price-low")
    products.sort(
      (a, b) =>
        Number(a.priceRange.minVariantPrice.amount) - Number(b.priceRange.minVariantPrice.amount),
    );
  if (s.sort === "price-high")
    products.sort(
      (a, b) =>
        Number(b.priceRange.minVariantPrice.amount) - Number(a.priceRange.minVariantPrice.amount),
    );
  const selectFilter = (
    key: "size" | "brand" | "condition" | "season" | "club" | "availability",
    value: string,
  ) =>
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, [key]: value === "all" ? undefined : value }),
    });
  const options = {
    size: [
      ...new Set(
        data.products.flatMap((p) =>
          p.variants.nodes.flatMap((v) =>
            v.selectedOptions.filter((o) => o.name.toLowerCase() === "size").map((o) => o.value),
          ),
        ),
      ),
    ],
    brand: [...new Set(data.products.map((p) => p.vendor).filter(Boolean))],
    condition: [
      ...new Set(data.products.flatMap((p) => p.tags.filter((t) => /condition:/i.test(t)))),
    ],
    season: [...new Set(data.products.flatMap((p) => p.tags.filter((t) => /season:/i.test(t))))],
    club: [...new Set(data.products.flatMap((p) => p.tags.filter((t) => /club:|team:/i.test(t))))],
    availability: ["Available", "Sold out"],
  };
  return (
    <main>
      <div className="wrap shop-heading">
        <span className="eyebrow muted">THE LOCKER / THE COLLECTIONS</span>
        <h1>{s.collection?.toUpperCase() ?? "FIND YOUR STORY."}</h1>
        <p>Football jerseys. Different eras. One beautiful game.</p>
        <form
          className="shop-search"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ to: ".", search: (prev) => ({ ...prev, q: draft || undefined }) });
          }}
        >
          <input
            aria-label="Search jerseys"
            placeholder="Search jerseys, clubs, or seasons…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="btn" type="submit">
            Search <ArrowUpRight size={17} />
          </button>
        </form>
      </div>
      <div className="wrap filter-bar">
        <nav className="filter-tabs" aria-label="Collection filters">
          <Link to="/shop" className={!s.collection ? "active" : ""}>
            Shop All
          </Link>
          {collections.map((c) => (
            <Link
              to="/shop"
              key={c}
              search={{ ...s, collection: c }}
              className={s.collection === c ? "active" : ""}
            >
              {c}
            </Link>
          ))}
        </nav>
        <div className="filter-controls">
          <button
            className="underlined-link"
            aria-expanded={filters}
            onClick={() => setFilters(!filters)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <Select
            value={s.sort ?? "newest"}
            onValueChange={(sort) =>
              void navigate({ to: ".", search: (prev) => ({ ...prev, sort }) })
            }
          >
            <SelectTrigger aria-label="Sort products" className="min-h-11 rounded-none w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="price-low">Price: low to high</SelectItem>
              <SelectItem value="price-high">Price: high to low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="wrap">
        {filters && (
          <div className="filter-panel">
            {(Object.keys(options) as (keyof typeof options)[]).map((key) => (
              <label key={key}>
                {key.toUpperCase()}
                <Select value={s[key] ?? "all"} onValueChange={(v) => selectFilter(key, v)}>
                  <SelectTrigger className="min-h-11 rounded-none" aria-label={`Filter by ${key}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All {key}</SelectItem>
                    {options[key].map((o) => (
                      <SelectItem value={o} key={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            ))}
          </div>
        )}
      </div>
      <section className="wrap shop-results" aria-label="Product results">
        {products.length ? (
          <>
            <p className="fineprint mb-6">{products.length} jerseys</p>
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        ) : (
          <div className="shop-empty">
            <ShoppingBag size={32} strokeWidth={1} />
            <span className="eyebrow muted">A NEW CHAPTER IS COMING</span>
            <h2>{data.error ? "Unable to load the collection." : "No products found."}</h2>
            <p>
              {data.error ??
                "Katalog asli sedang dipersiapkan. Belum ada produk yang tersedia dalam koleksi ini. Foto kampanye bukan inventaris yang dijual."}
            </p>
            {data.error ? (
              <button className="btn" onClick={() => void refetch()}>
                Try again
              </button>
            ) : (
              <Link to="/shop" className="underlined-link">
                Reset filters <ArrowUpRight size={17} />
              </Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
