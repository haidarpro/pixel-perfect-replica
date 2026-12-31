import { useState, useEffect } from "react";
import { Link, useHydrated, useNavigate } from "@tanstack/react-router";
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  ArrowUpRight,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useCart } from "@/stores/cart";
import { money } from "@/lib/shopify";
export const collections = [
  "New Arrivals",
  "Modern Jerseys",
  "Vintage Jerseys",
  "Rare & Limited",
  "National Teams",
];
export function Brand() {
  return (
    <span className="wordmark">
      THE LOCKER
      <span>
        ROOM<span className="brand-dot">®</span>
      </span>
    </span>
  );
}
export function Header() {
  const navigate = useNavigate();
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [account, setAccount] = useState(false);
  const [open, setOpen] = useState(false);
  const cart = useCart();
  const hydrated = useHydrated();
  useEffect(() => {
    if (open) void cart.sync();
  }, [open]);
  return (
    <>
      <header className="site-header wrap">
        <Link to="/" aria-label="The Locker Room home">
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/shop">Shop All</Link>
          {collections.map((c, i) => (
            <Link key={c} to="/shop" search={{ collection: c }}>
              {["New Arrivals", "Modern", "Vintage", "Rare & Limited", "National Teams"][i]}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <button aria-label="Search products" onClick={() => setSearch(true)}>
            <Search size={20} />
          </button>
          <button
            className="account-control"
            aria-label="Account information"
            onClick={() => setAccount(true)}
          >
            <UserRound size={20} />
          </button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button aria-label={`Shopping bag (${cart.cart?.totalQuantity ?? 0})`}>
                <ShoppingBag size={20} />
                <span className="cart-count">{cart.cart?.totalQuantity ?? 0}</span>
              </button>
            </SheetTrigger>
            <SheetContent className="!w-full !max-w-md flex flex-col">
              <SheetTitle>Your locker.</SheetTitle>
              <SheetDescription>Keranjang belanja Anda.</SheetDescription>
              <div className="cart-body">
                {!cart.cart?.lines.nodes.length ? (
                  <div className="empty-cart">
                    <ShoppingBag size={36} />
                    <h3>Your bag is empty.</h3>
                    <p>Temukan jersey dengan cerita Anda.</p>
                    <SheetClose asChild>
                      <Link to="/shop" className="btn">
                        Jelajahi Koleksi <ArrowUpRight size={18} />
                      </Link>
                    </SheetClose>
                  </div>
                ) : (
                  cart.cart.lines.nodes.map((l) => (
                    <div className="cart-line" key={l.id}>
                      {l.merchandise.product.images.nodes[0] && (
                        <img
                          src={l.merchandise.product.images.nodes[0].url}
                          alt={l.merchandise.product.title}
                        />
                      )}
                      <div>
                        <h3>{l.merchandise.product.title}</h3>
                        <p>{l.merchandise.title}</p>
                        <strong>
                          {money(l.merchandise.price.amount, l.merchandise.price.currencyCode)}
                        </strong>
                        <div className="quantity">
                          <button
                            disabled={cart.busy}
                            aria-label={`Decrease ${l.merchandise.product.title}`}
                            onClick={() => void cart.update(l.id, l.quantity - 1)}
                          >
                            <Minus size={16} />
                          </button>
                          {l.quantity}
                          <button
                            disabled={cart.busy}
                            aria-label={`Increase ${l.merchandise.product.title}`}
                            onClick={() => void cart.update(l.id, l.quantity + 1)}
                          >
                            <Plus size={16} />
                          </button>
                          <button
                            disabled={cart.busy}
                            aria-label={`Remove ${l.merchandise.product.title}`}
                            onClick={() => void cart.update(l.id, 0)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {cart.error && <p role="alert">{cart.error}</p>}
              {!!cart.cart?.lines.nodes.length && (
                <div>
                  <p className="total">
                    Total{" "}
                    <strong>
                      {money(
                        cart.cart.cost.totalAmount.amount,
                        cart.cart.cost.totalAmount.currencyCode,
                      )}
                    </strong>
                  </p>
                  <button
                    className="btn full"
                    disabled={cart.busy}
                    onClick={() => {
                      if (!cart.cart) return;
                      const url = new URL(cart.cart.checkoutUrl);
                      url.searchParams.set("channel", "online_store");
                      window.open(url.toString(), "_blank", "noopener,noreferrer");
                    }}
                  >
                    Checkout with Shopify <ArrowUpRight size={18} />
                  </button>
                  <p className="fineprint">Shipping and taxes calculated at checkout.</p>
                </div>
              )}
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger asChild>
              <button className="mobile-menu" aria-label="Open navigation">
                <Menu size={22} />
              </button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle>The Locker Room</SheetTitle>
              <SheetDescription>Find your collection.</SheetDescription>
              <nav className="mobile-links">
                <SheetClose asChild>
                  <Link to="/shop">Shop All</Link>
                </SheetClose>
                {collections.map((c) => (
                  <SheetClose asChild key={c}>
                    <Link to="/shop" search={{ collection: c }}>
                      {c}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      {hydrated && (
        <span data-testid="store-ready" className="sr-only">
          Store ready
        </span>
      )}
      <Dialog open={search} onOpenChange={setSearch}>
        <DialogContent>
          <DialogTitle>Find your next story.</DialogTitle>
          <DialogDescription>Cari jersey, klub, atau koleksi.</DialogDescription>
          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(false);
              void navigate({ to: "/shop", search: { q } });
            }}
          >
            <label className="sr-only" htmlFor="global-search">
              Search catalog
            </label>
            <input
              id="global-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search jerseys…"
            />
            <Link to="/shop" search={{ q }} className="btn" onClick={() => setSearch(false)}>
              Search <Search size={17} />
            </Link>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={account} onOpenChange={setAccount}>
        <DialogContent>
          <DialogTitle>Everyone is welcome.</DialogTitle>
          <DialogDescription>
            Belanja tanpa membuat akun. Fitur akun belum diaktifkan; checkout tersedia sebagai tamu
            ketika produk tersedia.
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Link to="/" aria-label="The Locker Room home">
            <Brand />
          </Link>
          <p>
            Authentic Football Jerseys.
            <br />
            Timeless Football Heritage.
          </p>
          <span className="footer-tagline">Every jersey has a story.</span>
        </div>
        <div>
          <h3>THE COLLECTIONS</h3>
          {collections.map((c) => (
            <Link key={c} to="/shop" search={{ collection: c }}>
              {c}
            </Link>
          ))}
        </div>
        <div>
          <h3>CUSTOMER CARE</h3>
          {[
            ["authenticity", "Authenticity Guide"],
            ["size", "Size Guide"],
            ["shipping", "Shipping & Returns"],
            ["faq", "FAQ"],
            ["contact", "Contact"],
            ["tracking", "Track Order"],
          ].map(([slug, title]) => (
            <Link key={slug} to="/guide/$slug" params={{ slug: slug ?? "" }}>
              {title}
            </Link>
          ))}
        </div>
        <div>
          <h3>THE SMALL PRINT</h3>
          <Link to="/guide/$slug" params={{ slug: "privacy" }}>
            Privacy Policy
          </Link>
          <Link to="/guide/$slug" params={{ slug: "terms" }}>
            Terms & Conditions
          </Link>
          <p className="footer-note">
            An independent football
            <br />
            jersey destination.
          </p>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 The Locker Room.</span>
        <span>
          FOR THE LOVE OF THE GAME. <span className="tiny-pitch">⊕</span>
        </span>
        <span>Indonesia · IDR</span>
      </div>
    </footer>
  );
}
