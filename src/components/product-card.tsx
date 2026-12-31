import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { money, type Product } from "@/lib/shopify";
export function ProductCard({ product: p }: { product: Product }) {
  const image = p.images.nodes[0];
  return (
    <Link to="/product/$handle" params={{ handle: p.handle }} className="product-card">
      <div className="product-photo">
        {image ? (
          <img
            src={image.url}
            alt={image.altText ?? p.title}
            width={400}
            height={500}
            loading="lazy"
          />
        ) : (
          <span>Product photography unavailable</span>
        )}
        <ArrowUpRight size={20} />
      </div>
      <p>
        {p.vendor} {p.productType && `/ ${p.productType}`}
      </p>
      <h3>{p.title}</h3>
      <div className="product-price">
        <strong>
          {money(p.priceRange.minVariantPrice.amount, p.priceRange.minVariantPrice.currencyCode)}
        </strong>
        <span>{p.variants.nodes.some((v) => v.availableForSale) ? "Available" : "Sold out"}</span>
      </div>
    </Link>
  );
}
