import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatDate, inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/orders")({
  component: AdminOrders,
});

const STATUSES = ["Placed", "Packed", "Shipped", "Delivered", "Cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () =>
    base44.entities.Order.list({ sort: "-created_date", limit: 100 })
      .then((list) => setOrders(Array.isArray(list) ? list : list.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (order, status) => {
    await base44.entities.Order.update(order.id, { status });
    toast.success(`Marked ${status}`);
    await load();
  };

  const saveShipping = async (order, patch) => {
    await base44.entities.Order.update(order.id, patch);
    toast.success("Shipping details saved");
    await load();
  };

  if (loading) return <p className="text-sm text-muted-foreground">Loading orders…</p>;

  if (orders.length === 0) {
    return (
      <p className="rounded-[22px] border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        No orders have been placed yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-display text-xl">Orders ({orders.length})</p>
      {orders.map((order) => (
        <div key={order.id} className="rounded-[22px] border border-border/70 bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              className="flex items-center gap-2 text-left"
            >
              <ChevronDown
                className={`h-4 w-4 text-muted-foreground transition-transform ${
                  expanded === order.id ? "rotate-180" : ""
                }`}
              />
              <span>
                <span className="block text-sm font-medium">{order.order_number}</span>
                <span className="mt-0.5 block text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  {order.customer_name} · {formatDate(order.created_date)} · {order.payment_method} ·{" "}
                  {order.payment_status}
                </span>
              </span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">{inr(order.total)}</span>
              <select
                value={order.status}
                onChange={(e) => changeStatus(order, e.target.value)}
                aria-label="Order status"
                className="h-9 rounded-full border border-border bg-background px-3 text-[11px] uppercase tracking-[0.12em] outline-none"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>

          {expanded === order.id && (
            <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <p className="eyebrow">Items</p>
                <ul className="mt-2 space-y-1 text-[13px]">
                  {(order.items || []).map((item, index) => (
                    <li key={index} className="flex justify-between gap-3">
                      <span>
                        {item.name} {item.size ? `(${item.size})` : ""} × {item.quantity}
                      </span>
                      <span>{inr(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 text-[12px] text-muted-foreground">
                  <p>Subtotal {inr(order.subtotal)}</p>
                  {order.discount > 0 && <p>Discount −{inr(order.discount)}</p>}
                  <p>Delivery {order.shipping_fee === 0 ? "Free" : inr(order.shipping_fee)}</p>
                </div>
              </div>
              <div>
                <p className="eyebrow">Customer</p>
                <p className="mt-2 text-[13px]">{order.customer_name}</p>
                <p className="text-[13px] text-muted-foreground">{order.email}</p>
                <p className="text-[13px] text-muted-foreground">{order.phone}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {order.shipping_address?.line1}
                  {order.shipping_address?.line2 ? `, ${order.shipping_address.line2}` : ""}
                  <br />
                  {order.shipping_address?.city}, {order.shipping_address?.state}{" "}
                  {order.shipping_address?.pincode}
                </p>
              </div>
              <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    Carrier
                  </span>
                  <input
                    defaultValue={order.carrier || ""}
                    placeholder="e.g. Delhivery"
                    onBlur={(e) => {
                      const value = e.target.value.trim();
                      if (value !== (order.carrier || "")) saveShipping(order, { carrier: value });
                    }}
                    className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-[13px] outline-none focus:border-accent"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    Tracking number
                  </span>
                  <input
                    defaultValue={order.tracking_number || ""}
                    placeholder="e.g. 1234567890"
                    onBlur={(e) => {
                      const value = e.target.value.trim();
                      if (value !== (order.tracking_number || ""))
                        saveShipping(order, { tracking_number: value });
                    }}
                    className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-[13px] outline-none focus:border-accent"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}