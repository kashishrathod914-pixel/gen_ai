import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Tag, Copy } from "lucide-react";
import { toast } from "sonner";
import ProductCard from "@/components/product/ProductCard";
import { useProducts } from "@/hooks/useProducts";
import { listPublicCoupons } from "@/lib/server-fns";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/_site/deals")({
  head: () => ({
    meta: [
      { title: "Deals & Offers — NEXORA" },
      {
        name: "description",
        content: "Every discounted piece in the house, plus the coupon codes you can use today.",
      },
    ],
  }),
  component: DealsPage,
});

function DealsPage() {
  const { products, loading } = useProducts({ sort: "discount" });
  const fetchCoupons = useServerFn(listPublicCoupons);
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    fetchCoupons()
      .then((list) => setCoupons(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  const discounted = products.filter(
    (item) => Number(item.original_price) > Number(item.price)
  );

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`${code} copied`);
    } catch {
      toast.error("Copy the code manually: " + code);
    }
  };

  return (
    <div className="pb-16">
      <div className="bg-primary py-16 text-primary-foreground">
        <div className="container-x">
          <p className="text-[10px] uppercase tracking-[0.3em] text-accent">Deals & offers</p>
          <h1 className="display-title mt-4 max-w-xl text-[clamp(2.4rem,5vw,4rem)]">
            Real discounts, every week
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/70">
            These are the deepest prices in the house right now. Stack a coupon on top and it gets
            better.
          </p>
        </div>
      </div>

      <div className="container-x -mt-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="flex items-center justify-between gap-3 rounded-[20px] border border-border bg-background p-5 card-lux"
            >
              <div>
                <p className="flex items-center gap-2 font-display text-lg">
                  <Tag className="h-4 w-4 text-accent" />
                  {coupon.code}
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  {coupon.description ||
                    (coupon.type === "percent" ? `${coupon.value}% off` : `${inr(coupon.value)} off`)}
                  {coupon.min_order > 0 ? ` · min ${inr(coupon.min_order)}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copy(coupon.code)}
                className="flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-[10px] uppercase tracking-[0.12em] hover:border-primary"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-accent" /> On sale now
            </p>
            <h2 className="display-title mt-4 text-[clamp(1.9rem,3.4vw,3rem)]">
              {loading ? "Loading deals…" : `${discounted.length} pieces reduced`}
            </h2>
          </div>
          <Link
            to="/shop"
            search={{ sort: "price_asc" }}
            className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
          >
            Shop everything
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/5] w-full rounded-[26px] bg-secondary" />
                <div className="mt-4 h-3 w-1/2 rounded bg-secondary" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {discounted.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}