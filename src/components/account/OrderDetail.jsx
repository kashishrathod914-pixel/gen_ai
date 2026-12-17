import { Link } from "@tanstack/react-router";
import { Check, XCircle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { estimatedDelivery, formatDate, inr } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  Placed: "bg-secondary text-foreground",
  Packed: "bg-accent/20 text-foreground",
  Shipped: "bg-accent/30 text-foreground",
  Delivered: "bg-[#5B6D5B]/15 text-[#4A5B4A]",
  Cancelled: "bg-destructive/10 text-destructive",
};

const STEPS = ["Placed", "Packed", "Shipped", "Delivered"];

export default function OrderDetail({ order, onCancel, cancelling }) {
  if (!order) return null;
  const address = order.shipping_address || {};
  const stepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "Cancelled";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[26px] border border-border/70 bg-card p-6">
        <div>
          <p className="eyebrow">Order</p>
          <p className="mt-2 font-display text-2xl">{order.order_number}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Placed {formatDate(order.created_date)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.14em]",
              STATUS_STYLES[order.status] || "bg-secondary"
            )}
          >
            {order.status}
          </span>
          <span className="rounded-full border border-border px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {order.payment_method} · {order.payment_status}
          </span>
        </div>
      </div>

      {cancelled ? (
        <div className="flex items-center gap-3 rounded-[22px] border border-destructive/30 bg-destructive/5 p-5">
          <XCircle className="h-5 w-5 text-destructive" />
          <p className="text-sm">
            This order was cancelled. Any amount charged is refunded to the original payment method
            within 5–7 working days.
          </p>
        </div>
      ) : (
        <div className="rounded-[26px] border border-border/70 bg-card p-6">
          <p className="eyebrow">Progress</p>
          <div className="mt-5 flex items-center">
            {STEPS.map((step, index) => {
              const done = index <= stepIndex;
              return (
                <div key={step} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-2">
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border text-[11px]",
                        done
                          ? "border-accent bg-accent text-primary"
                          : "border-border text-muted-foreground"
                      )}
                    >
                      {done ? <Check className="h-4 w-4" /> : index + 1}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] uppercase tracking-[0.1em]",
                        done ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {step}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <span
                      className={cn(
                        "mx-2 h-px flex-1",
                        index < stepIndex ? "bg-accent" : "bg-border"
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-4 text-[12px] text-muted-foreground">
            <span>
              {order.status === "Delivered"
                ? "Delivered — thank you for shopping with NEXORA."
                : `Estimated delivery by ${estimatedDelivery(order.created_date)}`}
            </span>
            {order.tracking_number && (
              <span>
                {order.carrier ? `${order.carrier} · ` : ""}Tracking {order.tracking_number}
              </span>
            )}
          </div>
          {onCancel && ["Placed", "Packed"].includes(order.status) && (
            <button
              type="button"
              onClick={onCancel}
              disabled={cancelling}
              className="mt-5 h-10 rounded-full border border-border px-5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-50"
            >
              {cancelling ? "Cancelling…" : "Cancel this order"}
            </button>
          )}
        </div>
      )}

      <div className="rounded-[26px] border border-border/70 bg-card p-6">
        <p className="eyebrow">Items</p>
        <div className="mt-4 space-y-4">
          {(order.items || []).map((item, index) => (
            <div key={`${item.product_id}-${index}`} className="flex items-center gap-4">
              <div className="w-16 shrink-0 overflow-hidden rounded-[12px] surface-cream">
                <Image src={item.image} alt={item.name} className="aspect-[4/5] w-full object-cover" />
              </div>
              <div className="flex-1">
                <Link
                  to="/product/$slug"
                  params={{ slug: item.slug }}
                  className="text-sm font-medium hover:text-accent"
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  {item.size ? `Size ${item.size} · ` : ""}Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm">{inr(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <dl className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{inr(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#5B6D5B]">
              <dt>Discount {order.coupon_code ? `(${order.coupon_code})` : ""}</dt>
              <dd>−{inr(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd>{order.shipping_fee === 0 ? "Free" : inr(order.shipping_fee)}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-medium">
            <dt>Total</dt>
            <dd>{inr(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[26px] border border-border/70 bg-card p-6">
          <p className="eyebrow">Delivering to</p>
          <p className="mt-3 text-sm font-medium">{address.full_name}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ""}
            <br />
            {address.city}, {address.state} {address.pincode}
            <br />
            {address.phone}
          </p>
        </div>
        <div className="rounded-[26px] border border-border/70 bg-card p-6">
          <p className="eyebrow">Contact</p>
          <p className="mt-3 text-sm">{order.customer_name}</p>
          <p className="mt-1 text-[13px] text-muted-foreground">{order.email}</p>
          <p className="text-[13px] text-muted-foreground">{order.phone}</p>
          {order.notes && (
            <p className="mt-3 text-[12px] italic text-muted-foreground">“{order.notes}”</p>
          )}
        </div>
      </div>
    </div>
  );
}