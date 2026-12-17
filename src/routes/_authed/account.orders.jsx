import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MiniTracker from "@/components/account/MiniTracker";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/account/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Order.list({ sort: "-created_date", limit: 50 })
      .then((list) => setOrders(Array.isArray(list) ? list : list.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading your orders…</p>;
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-[26px] border border-dashed border-border p-12 text-center">
        <p className="font-display text-2xl">No orders yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          When you place an order it will appear here with live status.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-display text-xl">Order history</p>
      {orders.map((order) => (
        <Link
          key={order.id}
          to="/account/orders/$orderId"
          params={{ orderId: order.id }}
          className="flex items-center justify-between gap-4 rounded-[22px] border border-border/70 bg-card p-5 transition-colors hover:border-primary/40"
        >
          <div>
            <p className="text-sm font-medium">{order.order_number}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {formatDate(order.created_date)} · {(order.items || []).length} items ·{" "}
              {order.payment_method}
            </p>
            <MiniTracker order={order} />
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{inr(order.total)}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-accent-foreground">
                {order.status}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </Link>
      ))}
    </div>
  );
}