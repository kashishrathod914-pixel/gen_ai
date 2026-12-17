import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Rating({ value = 0, count, size = "sm", className }) {
  const stars = [1, 2, 3, 4, 5];
  const dimension = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex items-center gap-0.5">
        {stars.map((star) => (
          <Star
            key={star}
            className={cn(
              dimension,
              star <= Math.round(value)
                ? "fill-accent text-accent"
                : "fill-transparent text-border"
            )}
          />
        ))}
      </div>
      <span className="text-[11px] text-muted-foreground">
        {Number(value || 0).toFixed(1)}
        {typeof count === "number" && ` (${count})`}
      </span>
    </div>
  );
}