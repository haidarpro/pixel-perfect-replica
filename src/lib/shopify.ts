import { queryOptions } from "@tanstack/react-query";
export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  tags: string[];
  vendor: string;
  productType: string;
  images: { nodes: { url: string; altText: string | null }[] };
  variants: { nodes: Variant[] };
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
}
export interface Variant {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable: number | null;
  price: { amount: string; currencyCode: string };
  selectedOptions: { name: string; value: string }[];
}
export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { totalAmount: { amount: string; currencyCode: string } };
  lines: {
    nodes: {
      id: string;
      quantity: number;
      merchandise: Variant & {
        product: { title: string; tags: string[]; images: { nodes: { url: string }[] } };
      };
    }[];
  };
}
export async function storefront<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch("https://r3g3-1eysnq-a2.myshopify.com/api/2026-10/graphql.json", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": "842be9156648edef91e423688bf008c7",
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error("The store is temporarily unavailable. Please try again.");
  const result = (await response.json()) as { data: T; errors?: { message: string }[] };
  if (result.errors?.length) throw new Error("The store could not complete this request.");
  return result.data;
}
const productFields = `id handle title description tags vendor productType images(first:5){nodes{url altText}} variants(first:100){nodes{id title availableForSale quantityAvailable price{amount currencyCode} selectedOptions{name value}}} priceRange{minVariantPrice{amount currencyCode}}`;
export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async () => {
    try {
      const data = await storefront<{ products: { nodes: Product[] } }>(
        `{ products(first:100, sortKey:CREATED_AT, reverse:true){nodes{${productFields}}} }`,
      );
      return { products: data.products.nodes, error: null };
    } catch {
      return {
        products: [] as Product[],
        error: "Koleksi belum dapat dimuat. Silakan coba kembali.",
      };
    }
  },
  staleTime: 60_000,
});
export const productQuery = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: async () =>
      (
        await storefront<{ product: Product | null }>(
          `query($handle:String!){product(handle:$handle){${productFields}}}`,
          { handle },
        )
      ).product,
  });
export function money(amount: string, currency = "IDR") {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}
export function allowedQuantity(
  variant: Pick<Variant, "availableForSale" | "quantityAvailable">,
  tags: string[],
  requested: number,
) {
  if (!variant.availableForSale) return 0;
  const unique = tags.some((t) => t.toLowerCase() === "unique-vintage");
  return Math.max(
    0,
    Math.min(Math.floor(requested), unique ? 1 : (variant.quantityAvailable ?? 99)),
  );
}
const cartFields = `id checkoutUrl totalQuantity cost{totalAmount{amount currencyCode}} lines(first:100){nodes{id quantity merchandise{... on ProductVariant{id title availableForSale quantityAvailable price{amount currencyCode} selectedOptions{name value} product{title tags images(first:1){nodes{url}}}}}}}`;
export async function cartRequest(
  operation: "create" | "add" | "update" | "remove",
  variables: Record<string, unknown>,
): Promise<Cart> {
  const settings = {
    create: ["cartCreate", "($input:CartInput!)", "(input:$input)"],
    add: [
      "cartLinesAdd",
      "($cartId:ID!,$lines:[CartLineInput!]!)",
      "(cartId:$cartId,lines:$lines)",
    ],
    update: [
      "cartLinesUpdate",
      "($cartId:ID!,$lines:[CartLineUpdateInput!]!)",
      "(cartId:$cartId,lines:$lines)",
    ],
    remove: [
      "cartLinesRemove",
      "($cartId:ID!,$lineIds:[ID!]!)",
      "(cartId:$cartId,lineIds:$lineIds)",
    ],
  }[operation];
  const [name, params, args] = settings;
  if (!name) throw new Error("Invalid cart operation");
  const data = await storefront<
    Record<string, { cart: Cart | null; userErrors: { message: string }[] }>
  >(`mutation${params}{${name}${args}{cart{${cartFields}} userErrors{message}}}`, variables);
  const result = data[name];
  if (!result?.cart || result.userErrors.length)
    throw new Error(result?.userErrors[0]?.message ?? "Cart not found");
  return result.cart;
}
export async function readCart(id: string) {
  return (
    await storefront<{ cart: Cart | null }>(`query($id:ID!){cart(id:$id){${cartFields}}}`, { id })
  ).cart;
}
