import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCategories } from "@/hooks/useProducts";

export const Route = createFileRoute("/_site/categories")({
  head: () => ({
    meta: [
      { title: "Categories — NEXORA" },
      { name: "description", content: "Five curated worlds: fashion, electronics, beauty, accessories and home." },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const categories = useCategories();

  return (
    <div className="container-x py-12 lg:py-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="h-px w-8 bg-accent" /> Browse
      </p>
      <h1 className="display-title mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)]">Shop by category</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Each world is edited by hand — a small number of pieces we would keep for ourselves.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            to="/category/$slug"
            params={{ slug: category.slug }}
            className="group relative overflow-hidden rounded-[28px]"
          >
            <Image
              src={category.image}
              alt={`${category.name} — ${category.tagline || "curated selection"}`}
              className="h-[320px] w-full object-cover transition-transform duration-[900ms] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/75 via-primary/10 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 text-primary-foreground">
              <p className="font-display text-2xl">{category.name}</p>
              <p className="mt-1 text-[12px] text-primary-foreground/70">{category.tagline}</p>
            </div>
            <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-background/20 backdrop-blur transition-colors group-hover:bg-background group-hover:text-foreground">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}