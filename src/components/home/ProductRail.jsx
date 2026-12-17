import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";

export default function ProductRail({ eyebrow, title, description, products, to, search }) {
  if (!products?.length) return null;

  return (
    <section className="container-x py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" /> {eyebrow}
          </p>
          <h2 className="display-title mt-4 text-[clamp(1.9rem,3.4vw,3rem)]">{title}</h2>
          {description && (
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <Link
          to={to || "/shop"}
          search={search}
          className="group inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-[11px] uppercase tracking-[0.16em] transition-colors hover:border-primary"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {products.map((product) => (
          <ProductCard key={product.id || product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}