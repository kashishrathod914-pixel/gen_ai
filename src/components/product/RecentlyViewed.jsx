import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { inr } from "@/lib/format";

const KEY = "nexora_recently_viewed";

export function rememberProduct(product) {
  if (!product?.slug) return;
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    const snapshot = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      image: product.images?.[0] || "",
      price: product.price,
    };
    const next = [snapshot, ...list.filter((item) => item.slug !== product.slug)].slice(0, 8);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
}

export function useRecentlyViewed(excludeSlug) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      setItems(list.filter((item) => item.slug !== excludeSlug).slice(0, 4));
    } catch {
      setItems([]);
    }
  }, [excludeSlug]);
  return items;
}

export default function RecentlyViewedRail({ excludeSlug }) {
  const items = useRecentlyViewed(excludeSlug);
  if (!items.length) return null;

  return (
    <section className="container-x border-t border-border pt-12">
      <p className="eyebrow">Recently viewed</p>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => (
          <Link key={item.slug} to="/product/$slug" params={{ slug: item.slug }} className="group">
            <div className="overflow-hidden rounded-[22px] surface-cream">
              <Image
                src={item.image}
                alt={item.name}
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <p className="mt-3 text-[13px] leading-snug">{item.name}</p>
            <p className="mt-1 text-[13px] font-medium">{inr(item.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}