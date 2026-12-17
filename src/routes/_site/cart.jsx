import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Minus, Plus, Trash2, Tag, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/AuthContext";
import { validateCoupon } from "@/lib/server-fns";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_site/cart")({
  head: () => ({ meta: [{ title: "Your Cart — NEXORA" }] }),
  component: CartPage,
});

function CartPage() {
  const { cart, loading, updateQuantity, removeItem, subtotal, settings } = useStore();
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(null);
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();
  const runValidate = useServerFn(validateCoupon);

  useEffect(() => {
    if (!applied?.code || !subtotal) return;
    let active = true;
    runValidate({ data: { code: applied.code, subtotal } })
      .then((res) => {
        if (!active) return;
        if (res.valid) setApplied({ code: res.code, discount: res.discount });
        else {
          setApplied(null);
          setMessage(res.message);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [subtotal]);

  const applyCoupon = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    setChecking(true);
    try {
      const res = await runValidate({ data: { code: code.trim(), subtotal } });
      if (res.valid) {
        setApplied({ code: res.code, discount: res.discount });
        setMessage(res.message);
      } else {
        setApplied(null);
        setMessage(res.message);
      }
    } finally {
      setChecking(false);
    }
  };

  const discount = applied?.discount || 0;
  const shipping = subtotal - discount >= settings.free_shipping_threshold ? 0 : settings.shipping_fee;
  const total = Math.max(0, subtotal - discount + shipping);

  if (isLoadingAuth || loading) {
    return (
      <div className="container-x py-24 text-center text-sm text-muted-foreground">
        Loading your cart…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Your cart is waiting</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Sign in to keep your bag saved across devices and check out in a couple of taps.
        </p>
        <button
          type="button"
          onClick={() => navigateToLogin()}
          className="mt-8 h-12 rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Sign in to shop
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Your cart is empty</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Nothing in the bag yet. Start with the pieces everyone is buying this week.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Shop best sellers
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <h1 className="display-title text-[clamp(2rem,4vw,3rem)]">Your cart</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {cart.length} {cart.length === 1 ? "item" : "items"} in your bag
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-[24px] border border-border/70 bg-card p-4"
            >
              <Link
                to="/product/$slug"
                params={{ slug: item.product_slug }}
                className="w-24 shrink-0 overflow-hidden rounded-[16px] surface-cream sm:w-28"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  className="aspect-[4/5] w-full object-cover"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {item.brand}
                    </p>
                    <Link
                      to="/product/$slug"
                      params={{ slug: item.product_slug }}
                      className="mt-1 block font-display text-lg leading-snug hover:text-accent"
                    >
                      {item.name}
                    </Link>
                    {item.size && (
                      <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                        Size {item.size}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex h-10 items-center rounded-full border border-border">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{inr(item.price * item.quantity)}</p>
                    {item.original_price > item.price && (
                      <p className="text-[11px] text-muted-foreground line-through">
                        {inr(item.original_price * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
          >
            Continue shopping <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-[26px] border border-border bg-secondary/40 p-6">
            <p className="font-display text-xl">Order summary</p>

            <form onSubmit={applyCoupon} className="mt-5">
              <div className="flex h-11 items-center gap-2 rounded-full border border-border bg-background px-4">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="w-full bg-transparent text-sm uppercase tracking-[0.1em] outline-none"
                />
                <button
                  type="submit"
                  disabled={checking}
                  className="text-[10px] uppercase tracking-[0.14em] text-accent-foreground disabled:opacity-50"
                >
                  {checking ? "…" : "Apply"}
                </button>
              </div>
              {message && (
                <p
                  className={`mt-2 text-[11px] ${
                    applied ? "text-[#5B6D5B]" : "text-destructive"
                  }`}
                >
                  {message}
                </p>
              )}
            </form>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{inr(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#5B6D5B]">
                  <dt>Coupon {applied.code}</dt>
                  <dd>−{inr(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd>{shipping === 0 ? "Free" : inr(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-medium">
                <dt>Total</dt>
                <dd>{inr(total)}</dd>
              </div>
            </dl>

            {shipping > 0 && (
              <p className="mt-3 text-[11px] text-muted-foreground">
                Add {inr(settings.free_shipping_threshold - (subtotal - discount))} more for free
                delivery.
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                navigate({ to: "/checkout", search: applied ? { coupon: applied.code } : {} })
              }
              className="mt-6 h-13 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
            >
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}