import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import OrderDetail from "@/components/account/OrderDetail";
import { cancelOrder } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/account/orders/$orderId")({
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const [order, setOrder] = useState(null);
  const [missing, setMissing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const runCancel = useServerFn(cancelOrder);

  const load = () =>
    base44.entities.Order.get(orderId)
      .then(setOrder)
      .catch(() => setMissing(true));

  useEffect(() => {
    load();
  }, [orderId]);

  const cancel = async () => {
    if (!window.confirm("Cancel this order? Stock will be returned to the store.")) return;
    setCancelling(true);
    try {
      await runCancel({ data: { orderId } });
      toast.success("Order cancelled");
      await load();
    } catch (error) {
      toast.error(error?.message || "We could not cancel this order");
    } finally {
      setCancelling(false);
    }
  };

  if (missing) {
    return (
      <div className="rounded-[26px] border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        That order could not be found.
      </div>
    );
  }

  if (!order) {
    return <p className="text-sm text-muted-foreground">Loading order…</p>;
  }

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All orders
      </Link>
      <OrderDetail order={order} onCancel={cancel} cancelling={cancelling} />
    </div>
  );
}