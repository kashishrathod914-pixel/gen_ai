import { createFileRoute } from "@tanstack/react-router";
import ShopBrowser from "@/components/shop/ShopBrowser";

export const Route = createFileRoute("/_site/shop")({
  validateSearch: (search) => ({
    q: typeof search.q === "string" ? search.q : undefined,
    category: typeof search.category === "string" ? search.category : undefined,
    sort: typeof search.sort === "string" ? search.sort : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop All — NEXORA" },
      {
        name: "description",
        content:
          "Browse every NEXORA piece across fashion, electronics, beauty, accessories and home. Filter by category, price and rating.",
      },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();
  return (
    <div className="pt-10">
      <div className="container-x pb-8">
        <p className="eyebrow flex items-center gap-3">
          <span className="h-px w-8 bg-accent" /> The full collection
        </p>
        <h1 className="display-title mt-4 text-[clamp(2.2rem,4.4vw,3.6rem)]">Shop everything</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Every piece in the house, in one place. Use the filters to find your size, your price
          and your rating.
        </p>
      </div>
      <ShopBrowser initial={search} />
    </div>
  );
}