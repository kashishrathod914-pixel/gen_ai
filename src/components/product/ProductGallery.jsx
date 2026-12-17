import { useState } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const VIEWS = [
  { label: "Full view", style: {} },
  { label: "Detail", style: { transform: "scale(1.8)", transformOrigin: "top left" } },
  { label: "Texture", style: { transform: "scale(2.4)", transformOrigin: "center" } },
  { label: "Edge", style: { transform: "scale(1.6)", transformOrigin: "bottom right" } },
];

export default function ProductGallery({ product }) {
  const [active, setActive] = useState(0);
  const src = product?.images?.[0];
  const view = VIEWS[active];

  return (
    <div>
      <div className="relative overflow-hidden rounded-[32px] surface-cream">
        <div className="aspect-[4/5] w-full overflow-hidden">
          <Image
            src={src}
            alt={`${product.name} — ${product.brand} — ${view.label.toLowerCase()}`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out"
            style={view.style}
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-3">
        {VIEWS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setActive(index)}
            aria-label={item.label}
            className={cn(
              "overflow-hidden rounded-[16px] border-2 transition-colors",
              active === index ? "border-accent" : "border-transparent"
            )}
          >
            <div className="aspect-square w-full overflow-hidden surface-cream">
              <Image
                src={src}
                alt={`${product.name} — ${item.label}`}
                className="h-full w-full object-cover"
                style={item.style}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}