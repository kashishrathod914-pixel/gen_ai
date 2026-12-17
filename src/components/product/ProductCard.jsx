import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { Image } from "@/components/ui/image";
import Rating from "@/components/product/Rating";
import QuickViewDialog from "@/components/product/QuickViewDialog";
import { discountPercent, inr } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const discount = discountPercent(product.price, product.original_price);
  const wished = isWishlisted(product.id || product.slug);
  const isNew = (product.tags || []).includes("new");

  return (
    <article className="group relative">
      <div className="relative overflow-hidden rounded-[26px] surface-cream">
        <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={product.name}>
          <Image
            src={product.images?.[0]}
            alt={`${product.name} — ${product.brand} — studio product shot`}
            className="aspect-[4/5] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-primary-foreground">
              -{discount}%
            </span>
          )}
          {isNew && (
            <span className="rounded-full bg-background/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] backdrop-blur">
              New
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/85 backdrop-blur transition-colors hover:bg-background"
        >
          <Heart
            className={cn("h-4 w-4", wished ? "fill-destructive text-destructive" : "text-foreground")}
          />
        </button>

        <div className="absolute inset-x-3 bottom-3 flex translate-y-0 gap-2 opacity-100 transition-all duration-500 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <QuickViewDialog
            product={product}
            trigger={
              <button
                type="button"
                className="h-10 flex-1 rounded-full bg-background/90 text-[11px] uppercase tracking-[0.14em] backdrop-blur transition-colors hover:bg-background"
              >
                Quick View
              </button>
            }
          />
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            aria-label="Add to cart"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          {product.brand}
        </p>
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="mt-1 block font-display text-[17px] leading-snug transition-colors hover:text-accent"
        >
          {product.name}
        </Link>
        <Rating value={product.rating} count={product.review_count} className="mt-1.5" />
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[15px] font-medium">{inr(product.price)}</span>
          {product.original_price > product.price && (
            <span className="text-xs text-muted-foreground line-through">
              {inr(product.original_price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}