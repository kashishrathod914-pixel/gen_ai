import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCategories } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";

export default function CategoryShowcase() {
  const categories = useCategories();

  return (
    <section className="container-x py-16 lg:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" /> Shop by category
          </p>
          <h2 className="display-title mt-4 text-[clamp(2rem,3.6vw,3.2rem)]">
            Five worlds, one house
          </h2>
        </div>
        <Link
          to="/categories"
          className="group inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground"
        >
          All categories
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            to="/category/$slug"
            params={{ slug: category.slug }}
            className={cn(
              "group relative overflow-hidden rounded-[28px]",
              index === 0 && "col-span-2 lg:row-span-2"
            )}
          >
            <Image
              src={category.image}
              alt={`${category.name} — ${category.tagline || "curated selection"}`}
              className={cn(
                "w-full object-cover transition-transform duration-[900ms] group-hover:scale-105",
                index === 0 ? "h-[300px] lg:h-[460px]" : "h-[180px] lg:h-[222px]"
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" />
            <div className="absolute inset-x-5 bottom-5 text-primary-foreground">
              <p className="text-[9px] uppercase tracking-[0.28em] text-primary-foreground/70">
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className={cn("mt-1 font-display", index === 0 ? "text-2xl lg:text-3xl" : "text-lg")}>
                {category.name}
              </p>
              <p className="mt-1 text-[11px] text-primary-foreground/70">{category.tagline}</p>
            </div>
            <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-background/20 text-primary-foreground backdrop-blur transition-colors group-hover:bg-background group-hover:text-foreground">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}