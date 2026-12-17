import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/AuthContext";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_site/wishlist")({
  head: () => ({ meta: [{ title: "Your Wishlist — NEXORA" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist, loading, addToCart, toggleWishlist } = useStore();
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();

  const moveToCart = async (item) => {
    const product = await base44.entities.Product.get(item.product_id);
    await addToCart(product, 1, product.sizes?.[0] || "");
  };

  if (isLoadingAuth || loading) {
    return (
      <div className="container-x py-24 text-center text-sm text-muted-foreground">
        Loading your wishlist…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Save what you love</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Sign in to keep a wishlist of the pieces you are thinking about.
        </p>
        <button
          type="button"
          onClick={() => navigateToLogin()}
          className="mt-8 h-12 rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <p className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-accent" /> Saved for later
      </p>
      <h1 className="display-title mt-4 text-[clamp(2rem,4vw,3rem)]">Your wishlist</h1>

      {wishlist.length === 0 ? (
        <div className="mt-10 rounded-[26px] border border-dashed border-border py-20 text-center">
          <Heart className="mx-auto h-8 w-8 text-accent" />
          <p className="mt-4 font-display text-2xl">Nothing saved yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart on any product to keep it here.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((item) => (
            <div key={item.id} className="rounded-[24px] border border-border/70 bg-card p-4">
              <div className="flex gap-4">
                <Link
                  to="/product/$slug"
                  params={{ slug: item.product_slug }}
                  className="w-24 shrink-0 overflow-hidden rounded-[16px] surface-cream"
                >
                  <Image src={item.image} alt={item.name} className="aspect-[4/5] w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {item.brand}
                    </p>
                    <Link
                      to="/product/$slug"
                      params={{ slug: item.product_slug }}
                      className="mt-1 block font-display text-base leading-snug hover:text-accent"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm font-medium">{inr(item.price)}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => moveToCart(item)}
                      className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary text-[10px] uppercase tracking-[0.12em] text-primary-foreground"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist({ id: item.product_id, name: item.name })}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}