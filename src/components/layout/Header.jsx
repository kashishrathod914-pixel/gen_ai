import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { CATEGORIES } from "@/data/catalog";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Deals", to: "/deals" },
  { label: "Categories", to: "/categories" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
      {count}
    </span>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState([]);
  const [results, setResults] = useState([]);
  const { cartCount, wishlist } = useStore();
  const { user, isAuthenticated, navigateToLogin, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const loadCatalog = () => {
    if (catalog.length) return;
    base44.entities.Product.list({ limit: 200 })
      .then((page) => setCatalog(Array.isArray(page) ? page : page.items || []))
      .catch(() => {});
  };

  const search = (value) => {
    setQuery(value);
    const needle = value.trim().toLowerCase();
    if (needle.length < 2) {
      setResults([]);
      return;
    }
    loadCatalog();
    setResults(
      catalog
        .filter(
          (item) =>
            item.name.toLowerCase().includes(needle) ||
            (item.brand || "").toLowerCase().includes(needle) ||
            (item.category || "").toLowerCase().includes(needle)
        )
        .slice(0, 5)
    );
  };

  const submitSearch = (event) => {
    event.preventDefault();
    navigate({ to: "/shop", search: { q: query.trim() || undefined } });
    setResults([]);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-primary text-primary-foreground">
        <div className="container-x flex h-9 items-center justify-center overflow-hidden text-[11px] uppercase tracking-[0.22em]">
          <span className="hidden sm:inline">Free delivery on orders above ₹1,999</span>
          <span className="mx-3 hidden text-accent sm:inline">◆</span>
          <span>Extra 10% off your first order — code NEXORA10</span>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-500",
          scrolled
            ? "border-border/70 bg-background/85 backdrop-blur-xl"
            : "border-transparent bg-background"
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-secondary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="group flex flex-col leading-none">
              <span className="font-display text-[26px] tracking-[0.22em] text-foreground">
                NEXORA
              </span>
              <span className="mt-1 hidden text-[9px] uppercase tracking-[0.34em] text-muted-foreground sm:block">
                Discover More. Shop Better.
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="relative text-[13px] uppercase tracking-[0.14em] text-foreground/75 transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <form onSubmit={submitSearch} className="relative hidden md:block">
              <div className="flex h-10 items-center gap-2 rounded-full border border-border/80 bg-card px-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  value={query}
                  onFocus={loadCatalog}
                  onChange={(e) => search(e.target.value)}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="w-32 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70 transition-all focus:w-44"
                />
                {query && (
                  <button type="button" onClick={() => { setQuery(""); setResults([]); }} aria-label="Clear search">
                    <X className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>

              {results.length > 0 && (
                <div className="absolute right-0 top-12 w-80 overflow-hidden rounded-[20px] border border-border bg-background p-2 shadow-xl">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      to="/product/$slug"
                      params={{ slug: item.slug }}
                      onClick={() => setResults([])}
                      className="flex items-center gap-3 rounded-xl p-2 hover:bg-secondary"
                    >
                      <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md surface-cream">
                        <Image src={item.images?.[0]} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px]">{item.name}</span>
                        <span className="block text-[11px] text-muted-foreground">{inr(item.price)}</span>
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={submitSearch}
                    className="mt-1 w-full rounded-xl bg-secondary px-3 py-2 text-[10px] uppercase tracking-[0.14em]"
                  >
                    See all results
                  </button>
                </div>
              )}
            </form>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-secondary"
            >
              <Heart className="h-[19px] w-[19px]" />
              <Badge count={wishlist.length} />
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-secondary"
            >
              <ShoppingBag className="h-[19px] w-[19px]" />
              <Badge count={cartCount} />
            </Link>

            {isAuthenticated ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/account"
                  className="flex h-11 items-center gap-2 rounded-full border border-border px-4 text-[12px] uppercase tracking-[0.12em] hover:bg-secondary"
                >
                  <User className="h-4 w-4" />
                  {user?.full_name?.split(" ")[0] || "Account"}
                </Link>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="text-[12px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigateToLogin()}
                className="hidden h-11 items-center rounded-full bg-primary px-5 text-[12px] uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90 sm:flex"
              >
                Login / Register
              </button>
            )}
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-background p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl tracking-[0.22em]">NEXORA</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitSearch} className="mt-6">
              <div className="flex h-12 items-center gap-2 rounded-full border border-border bg-card px-4">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </form>

            <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm uppercase tracking-[0.14em] hover:bg-secondary"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <p className="mt-8 eyebrow">Shop by category</p>
            <div className="mt-3 flex flex-col gap-1">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to="/category/$slug"
                  params={{ slug: cat.slug }}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm text-foreground/80 hover:bg-secondary"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="mt-8 border-t border-border pt-6">
              {isAuthenticated ? (
                <div className="flex flex-col gap-3">
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex h-12 items-center justify-center rounded-full border border-border text-sm uppercase tracking-[0.14em]"
                  >
                    My Account
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="text-xs uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigateToLogin();
                  }}
                  className="h-12 w-full rounded-full bg-primary text-sm uppercase tracking-[0.14em] text-primary-foreground"
                >
                  Login / Register
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}