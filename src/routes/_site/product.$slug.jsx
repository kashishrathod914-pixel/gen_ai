import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Heart, Minus, Plus, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import ProductGallery from "@/components/product/ProductGallery";
import ProductReviews from "@/components/product/ProductReviews";
import RecentlyViewed, { rememberProduct } from "@/components/product/RecentlyViewed";
import ProductCard from "@/components/product/ProductCard";
import Rating from "@/components/product/Rating";
import { useProductBySlug, useProducts, useProductReviews } from "@/hooks/useProducts";
import { useStore } from "@/lib/store";
import { discountPercent, inr } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_site/product/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { product, loading } = useProductBySlug(slug);
  const { addToCart, toggleWishlist, isWishlisted, settings } = useStore();
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const reviews = useProductReviews(product?.id);
  const { products: sameCategory } = useProducts({ category: product?.category });

  useEffect(() => {
    if (product) {
      rememberProduct(product);
      setSize(product.sizes?.[0] || "");
      setQuantity(1);
    }
  }, [product]);

  const related = useMemo(
    () => sameCategory.filter((item) => item.slug !== slug).slice(0, 4),
    [sameCategory, slug]
  );

  if (loading) {
    return (
      <div className="container-x py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-[32px] bg-secondary" />
          <div className="space-y-4">
            <div className="h-3 w-24 animate-pulse rounded bg-secondary" />
            <div className="h-8 w-2/3 animate-pulse rounded bg-secondary" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-secondary" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">We could not find that piece</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          It may have sold out or been retired from the collection.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const discount = discountPercent(product.price, product.original_price);
  const inStock = Number(product.stock) > 0;
  const wished = isWishlisted(product.id);

  const buyNow = async () => {
    await addToCart(product, quantity, size);
    navigate({ to: "/checkout" });
  };

  return (
    <div className="pb-16">
      <div className="container-x pt-8">
        <nav className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-foreground">Shop</Link>
          <span>/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>
      </div>

      <div className="container-x mt-8 grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductGallery product={product} />
        </div>

        <div>
          <p className="eyebrow">{product.brand}</p>
          <h1 className="display-title mt-3 text-[clamp(2rem,3.6vw,2.9rem)]">{product.name}</h1>
          <div className="mt-3 flex items-center gap-4">
            <Rating value={product.rating} count={product.review_count} size="md" />
            <a href="#reviews" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground underline underline-offset-4">
              Read reviews
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-4xl">{inr(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {inr(product.original_price)}
                </span>
                <span className="rounded-full bg-accent/15 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-accent-foreground">
                  Save {discount}%
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">Inclusive of all taxes</p>

          <div className="mt-6 rounded-[22px] border border-border bg-secondary/40 p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Offers on this piece
            </p>
            <ul className="mt-3 space-y-2 text-[13px]">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 rounded-full bg-accent" />
                Extra 10% off with code <strong className="font-medium">NEXORA10</strong> on orders above ₹999
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 rounded-full bg-accent" />
                Free delivery on orders above {inr(settings.free_shipping_threshold)}
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-1 w-1 rounded-full bg-accent" />
                7-day easy returns, no questions asked
              </li>
            </ul>
          </div>

          {product.sizes?.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Size</p>
                <span className="text-[11px] text-muted-foreground">True to size</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSize(option)}
                    className={cn(
                      "h-11 min-w-12 rounded-full border px-4 text-xs uppercase tracking-[0.1em] transition-colors",
                      size === option
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors?.length > 0 && (
            <div className="mt-6">
              <p className="eyebrow">Colour</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <span
                    key={color}
                    className="rounded-full border border-border px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] text-muted-foreground"
                  >
                    {color}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex items-center gap-4">
            <p
              className={cn(
                "text-[11px] uppercase tracking-[0.16em]",
                inStock ? "text-[#5B6D5B]" : "text-destructive"
              )}
            >
              {inStock ? `In stock · ${product.stock} left` : "Out of stock"}
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-14 items-center justify-between rounded-full border border-border px-2 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 20, q + 1))}
                aria-label="Increase quantity"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => addToCart(product, quantity, size)}
              className="h-14 flex-1 rounded-full bg-primary text-[12px] uppercase tracking-[0.16em] text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Add to Cart
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-border hover:border-primary"
            >
              <Heart className={cn("h-5 w-5", wished && "fill-destructive text-destructive")} />
            </button>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={buyNow}
            className="mt-3 h-14 w-full rounded-full border border-primary text-[12px] uppercase tracking-[0.16em] transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
          >
            Buy Now
          </button>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-border pt-6 text-center">
            {[
              { icon: Truck, label: "Free delivery over ₹1,999" },
              { icon: RotateCcw, label: "7-day returns" },
              { icon: ShieldCheck, label: "Authentic guaranteed" },
            ].map(({ icon: Icon, label }) => (
              <div key={label}>
                <Icon className="mx-auto h-5 w-5 text-accent" />
                <p className="mt-2 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 border-t border-border pt-8">
            <p className="eyebrow">Description</p>
            <p className="mt-3 text-sm leading-relaxed text-foreground/80">{product.description}</p>
            {product.highlights?.length > 0 && (
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {product.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="container-x mt-16">
        <ProductReviews
          product={product}
          reviews={reviews}
          onSubmitted={() => navigate({ to: "/product/$slug", params: { slug } })}
        />
      </div>

      {related.length > 0 && (
        <section className="container-x mt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">You may also like</p>
              <h2 className="display-title mt-3 text-3xl">Related pieces</h2>
            </div>
            <Link
              to="/category/$slug"
              params={{ slug: "fashion" }}
              className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
            >
              Browse category
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-16">
        <RecentlyViewed excludeSlug={slug} />
      </div>
    </div>
  );
}