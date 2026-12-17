import { useState } from "react";
import { SlidersHorizontal, X, Search } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import FilterPanel, { SORT_OPTIONS } from "@/components/shop/FilterPanel";
import { useProducts, useBrands } from "@/hooks/useProducts";
import { cn } from "@/lib/utils";

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[4/5] w-full rounded-[26px] bg-secondary" />
          <div className="mt-4 h-3 w-1/3 rounded bg-secondary" />
          <div className="mt-2 h-4 w-2/3 rounded bg-secondary" />
          <div className="mt-2 h-3 w-1/4 rounded bg-secondary" />
        </div>
      ))}
    </div>
  );
}

export default function ShopBrowser({ initial = {}, lockedCategory = "", showSearch = true }) {
  const [filters, setFilters] = useState({
    q: initial.q || "",
    category: lockedCategory || initial.category || "",
    minPrice: 0,
    maxPrice: 0,
    rating: 0,
    brand: "",
    inStock: false,
    sort: initial.sort || "popular",
  });
  const [drawer, setDrawer] = useState(false);
  const brands = useBrands();

  const { products, loading } = useProducts({
    q: filters.q,
    category: filters.category,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    rating: filters.rating,
    brand: filters.brand,
    inStock: filters.inStock,
    sort: filters.sort,
  });

  const activeCount =
    (filters.category ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.rating ? 1 : 0) +
    (filters.brand ? 1 : 0) +
    (filters.inStock ? 1 : 0) +
    (filters.q ? 1 : 0);

  return (
    <div className="container-x pb-16">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        {showSearch && (
          <div className="flex h-11 w-full items-center gap-2 rounded-full border border-border bg-card px-4 sm:max-w-xs">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={filters.q}
              onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value }))}
              placeholder="Search in products"
              aria-label="Search products"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
            />
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="flex h-11 items-center gap-2 rounded-full border border-border px-4 text-[11px] uppercase tracking-[0.14em] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                {activeCount}
              </span>
            )}
          </button>

          <p className="hidden text-xs uppercase tracking-[0.14em] text-muted-foreground sm:block">
            {loading ? "Loading…" : `${products.length} products`}
          </p>

          <label className="flex h-11 items-center gap-2 rounded-full border border-border px-4 text-[11px] uppercase tracking-[0.14em]">
            <span className="text-muted-foreground">Sort</span>
            <select
              value={filters.sort}
              onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
              aria-label="Sort products"
              className="bg-transparent text-[11px] uppercase tracking-[0.14em] outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[210px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-32">
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              lockedCategory={lockedCategory}
              brands={brands}
            />
          </div>
        </aside>

        <div>
          {loading ? (
            <GridSkeleton />
          ) : products.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-border py-20 text-center">
              <p className="font-display text-2xl">Nothing matches those filters</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try widening your price range or clearing the filters.
              </p>
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    q: "",
                    category: lockedCategory || "",
                    minPrice: 0,
                    maxPrice: 0,
                    rating: 0,
                    brand: "",
                    inStock: false,
                    sort: "popular",
                  })
                }
                className="mt-6 h-11 rounded-full bg-primary px-6 text-[11px] uppercase tracking-[0.14em] text-primary-foreground"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
            onClick={() => setDrawer(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-[28px] bg-background p-6">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl">Filters</p>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6">
              <FilterPanel
                filters={filters}
                setFilters={setFilters}
                lockedCategory={lockedCategory}
                brands={brands}
              />
            </div>
            <button
              type="button"
              onClick={() => setDrawer(false)}
              className={cn(
                "mt-8 h-12 w-full rounded-full bg-primary text-[12px] uppercase tracking-[0.14em] text-primary-foreground"
              )}
            >
              Show {products.length} products
            </button>
          </div>
        </div>
      )}
    </div>
  );
}