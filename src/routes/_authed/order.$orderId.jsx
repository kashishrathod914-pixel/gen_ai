import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Package, Truck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import OrderDetail from "@/components/account/OrderDetail";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/order/$orderId")({
  head: () => ({ meta: [{ title: "Order confirmed — NEXORA" }] }),
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { orderId } = Route.useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let active = true;
    base44.entities.Order.get(orderId)
      .then((record) => {
        if (active) setOrder(record);
      })
      .catch(() => {
        if (active) setMissing(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="container-x py-24 text-center text-sm text-muted-foreground">
        Preparing your receipt…
      </div>
    );
  }

  if (missing || !order) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="display-title text-4xl">Order not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We could not open that order. Check your order history instead.
        </p>
        <Link
          to="/account/orders"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          View my orders
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <div className="relative overflow-hidden border-b border-border bg-secondary/50 py-16">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="block h-40 w-40 animate-ripple rounded-full border border-accent" />
        </div>
        <div className="container-x relative text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-primary">
            <Check className="h-8 w-8" />
          </span>
          <h1 className="display-title mt-6 text-[clamp(2rem,4vw,3rem)]">Thank you, {order.customer_name.split(" ")[0]}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Your order <strong className="font-medium text-foreground">{order.order_number}</strong> is
            confirmed. We will email you at {order.email} as soon as it ships.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-[11px] uppercase tracking-[0.14em]">
            <Package className="h-4 w-4 text-accent" />
            {order.payment_method === "COD"
              ? `Pay ${inr(order.total)} on delivery`
              : `Paid ${inr(order.total)}`}
          </div>
        </div>
      </div>

      <div className="container-x mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <OrderDetail order={order} />
        <aside className="space-y-4">
          <div className="rounded-[26px] border border-border bg-card p-6">
            <p className="font-display text-xl">What happens next</p>
            <ol className="mt-4 space-y-4">
              {[
                { icon: Check, title: "Order confirmed", body: "We have your order and payment method." },
                { icon: Package, title: "Packed with care", body: "Hand-checked and wrapped within 24 hours." },
                { icon: Truck, title: "On its way", body: "Delivery in 2–4 working days, tracked throughout." },
              ].map(({ icon: Icon, title, body }, index) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-accent">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">
                      {index + 1}. {title}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-muted-foreground">{body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <Link
            to="/shop"
            className="flex h-12 items-center justify-center rounded-full bg-primary text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
          >
            Continue shopping
          </Link>
          <Link
            to="/account/orders"
            className="flex h-12 items-center justify-center rounded-full border border-border text-[11px] uppercase tracking-[0.16em]"
          >
            View order history
          </Link>
        </aside>
      </div>
    </div>
  );
}