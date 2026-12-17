import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.User.list()
      .then((list) => setCustomers(Array.isArray(list) ? list : list.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-muted-foreground">Loading customers…</p>;

  return (
    <div className="space-y-4">
      <p className="font-display text-xl">Customers ({customers.length})</p>
      <div className="overflow-hidden rounded-[22px] border border-border/70 bg-card">
        <div className="divide-y divide-border">
          {customers.map((customer) => (
            <div key={customer.id} className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-medium">{customer.full_name || "—"}</p>
                <p className="text-[12px] text-muted-foreground">{customer.email}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-[0.12em] text-accent-foreground">
                  {customer.role}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Joined {formatDate(customer.created_date)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}