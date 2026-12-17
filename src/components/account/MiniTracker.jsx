import { cn } from "@/lib/utils";
import { estimatedDelivery } from "@/lib/format";

const STEPS = ["Placed", "Packed", "Shipped", "Delivered"];

export default function MiniTracker({ order }) {
  if (!order || order.status === "Cancelled") return null;
  const index = STEPS.indexOf(order.status);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {STEPS.map((step, i) => (
        <span
          key={step}
          className={cn("h-1 w-7 rounded-full", i <= index ? "bg-accent" : "bg-border")}
        />
      ))}
      <span className="ml-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {order.status === "Delivered"
          ? "Delivered"
          : `Est. delivery ${estimatedDelivery(order.created_date)}`}
      </span>
    </div>
  );
}