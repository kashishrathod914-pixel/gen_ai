import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import Rating from "@/components/product/Rating";
import { discountPercent, inr } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function QuickViewDialog({ product, trigger }) {
  const [size, setSize] = useState(product.sizes?.[0] || "");
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useStore();
  const discount = discountPercent(product.price, product.original_price);
  const sizes = product.sizes || [];

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-3xl gap-0 overflow-hidden rounded-[28px] border-border bg-background p-0">
        <div className="grid md:grid-cols-2">
          <div className="surface-cream">
            <Image
              src={product.images?.[0]}
              alt={`${product.name} — ${product.brand} — quick view`}
              className="h-64 w-full object-cover md:h-full"
            />
          </div>
          <div className="p-6 sm:p-8">
            <p className="eyebrow">{product.brand}</p>
            <DialogTitle className="mt-2 font-display text-2xl leading-tight">
              {product.name}
            </DialogTitle>
            <Rating value={product.rating} count={product.review_count} className="mt-2" />
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-xl font-medium">{inr(product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-sm text-muted-foreground line-through">
                    {inr(product.original_price)}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
                    {discount}% off
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {sizes.length > 0 && (
              <div className="mt-5">
                <p className="eyebrow">Size</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={cn(
                        "h-9 min-w-11 rounded-full border px-3 text-xs uppercase tracking-[0.1em] transition-colors",
                        size === s
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-11 items-center rounded-full border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-11 w-11 text-lg"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  className="h-11 w-11 text-lg"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => addToCart(product, quantity, size)}
                className="h-11 flex-1 rounded-full bg-primary text-[12px] uppercase tracking-[0.14em] text-primary-foreground transition-opacity hover:opacity-90"
              >
                Add to Cart
              </button>
            </div>

            <Link
              to="/product/$slug"
              params={{ slug: product.slug }}
              className="mt-4 inline-block text-xs uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              View full details
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}