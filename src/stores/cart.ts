import { create } from "zustand";
import {
  cartRequest,
  readCart,
  allowedQuantity,
  type Cart,
  type Product,
  type Variant,
} from "@/lib/shopify";
interface State {
  cart: Cart | null;
  busy: boolean;
  error: string | null;
  add: (p: Product, v: Variant) => Promise<void>;
  update: (id: string, q: number) => Promise<void>;
  sync: () => Promise<void>;
}
function save(cart: Cart | null) {
  try {
    if (cart) localStorage.setItem("locker-cart", cart.id);
    else localStorage.removeItem("locker-cart");
  } catch {
    /* Shopify cart remains usable without browser storage. */
  }
}
export const useCart = create<State>((set, get) => ({
  cart: null,
  busy: false,
  error: null,
  add: async (p, v) => {
    if (get().busy) return;
    set({ busy: true, error: null });
    try {
      const current = get().cart;
      const line = current?.lines.nodes.find((l) => l.merchandise.id === v.id);
      const quantity = allowedQuantity(v, p.tags, (line?.quantity ?? 0) + 1);
      if (!quantity) throw new Error("This item is not available.");
      const cart = await cartRequest(
        !current ? "create" : line ? "update" : "add",
        !current
          ? { input: { lines: [{ merchandiseId: v.id, quantity }] } }
          : line
            ? { cartId: current.id, lines: [{ id: line.id, quantity }] }
            : { cartId: current.id, lines: [{ merchandiseId: v.id, quantity }] },
      );
      set({ cart });
      save(cart);
    } catch (e) {
      const error = e instanceof Error ? e.message : "Please try again.";
      if (/cart not found|does not exist/i.test(error)) {
        set({ cart: null });
        save(null);
      }
      set({ error });
    } finally {
      set({ busy: false });
    }
  },
  update: async (id, q) => {
    const current = get().cart;
    if (!current || get().busy) return;
    const line = current.lines.nodes.find((l) => l.id === id);
    if (!line) return;
    set({ busy: true, error: null });
    try {
      const quantity = allowedQuantity(line.merchandise, line.merchandise.product.tags, q);
      const cart = await cartRequest(
        quantity <= 0 ? "remove" : "update",
        quantity <= 0
          ? { cartId: current.id, lineIds: [id] }
          : { cartId: current.id, lines: [{ id, quantity }] },
      );
      set({ cart });
      save(cart);
    } catch (e) {
      const error = e instanceof Error ? e.message : "Please try again.";
      if (/cart not found|does not exist/i.test(error)) {
        set({ cart: null });
        save(null);
      }
      set({ error });
    } finally {
      set({ busy: false });
    }
  },
  sync: async () => {
    if (get().busy) return;
    let id = get().cart?.id;
    try {
      id ??= localStorage.getItem("locker-cart") ?? undefined;
    } catch {
      /* Storage is optional. */
    }
    if (!id) return;
    set({ busy: true });
    try {
      const cart = await readCart(id);
      set({ cart });
      save(cart);
    } catch {
      set({ error: "Keranjang belum dapat diperbarui. Coba kembali." });
    } finally {
      set({ busy: false });
    }
  },
}));
