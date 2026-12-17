import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const [stats, setStats] = useState({
    orders: 0,
    revenue: 0,
    products: 0,
    lowStock: 0,
    customers: 0,
    pending: 0,
  });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [orderAgg, productPage, lowStockPage, userPage, recentPage] = await Promise.all([
        base44.entities.Order.aggregate({ groupBy: "status", sum: ["total"] }),
        base44.entities.Product.count({}),
        base44.entities.Product.count({ stock: { $lte: 5 } }),
        base44.entities.User.list().catch(() => []),
        base44.entities.Order.list({ sort: "-created_date", limit: 5 }),
      ]);
      const rows = orderAgg.rows || [];
      const orders = rows.reduce((sum, row) => sum + row.count, 0);
      const revenue = rows.reduce((sum, row) => sum + Number(row.sum_total || 0), 0);
      const pending = rows
        .filter((row) => row.status === "Placed" || row.status === "Packed")
        .reduce((sum, row) => sum + row.count, 0);
      setStats({
        orders,
        revenue,
        products: productPage,
        lowStock: lowStockPage,
        customers: Array.isArray(userPage) ? userPage.length : 0,
        pending,
      });
      setRecent(Array.isArray(recentPage) ? recentPage : recentPage.items || []);
    };
    load().catch(() => {});
  }, []);

  const cards = [
    { label: "Revenue", value: inr(stats.revenue) },
    { label: "Orders", value: stats.orders },
    { label: "Awaiting fulfilment", value: stats.pending },
    { label: "Products live", value: stats.products },
    { label: "Low stock (≤5)", value: stats.lowStock },
    { label: "Customers", value: stats.customers },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-[22px] border border-border/70 bg-card p-5">
            <p className="eyebrow">{card.label}</p>
            <p className="mt-2 font-display text-3xl">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[26px] border border-border/70 bg-card p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl">Latest orders</p>
          <Link to="/admin/orders" className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-border">
            {recent.map((order) => (
              <div key={order.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">{order.order_number}</p>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    {order.customer_name} · {order.payment_method}
                  </p>
                </div>
                <div className="text-right">
                  <p>{inr(order.total)}</p>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-accent-foreground">
                    {order.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}