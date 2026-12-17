import { cn } from "@/lib/utils";

export const CATEGORY_OPTIONS = [
  "Fashion",
  "Electronics",
  "Beauty & Skincare",
  "Accessories",
  "Home & Lifestyle",
];

export const SORT_OPTIONS = [
  { value: "popular", label: "Popularity" },
  { value: "newest", label: "Newest arrivals" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "discount", label: "Biggest discount" },
  { value: "rating", label: "Top rated" },
];

export const PRICE_RANGES = [
  { label: "Under ₹800", min: 0, max: 800 },
  { label: "₹800 – ₹1,500", min: 800, max: 1500 },
  { label: "₹1,500 – ₹3,000", min: 1500, max: 3000 },
  { label: "Above ₹3,000", min: 3000, max: 0 },
];

export const RATING_OPTIONS = [4, 3, 2];

export default function FilterPanel({ filters, setFilters, lockedCategory, brands = [] }) {
  const set = (patch) => setFilters((prev) => ({ ...prev, ...patch }));

  const chooseRange = (range) => {
    const same = filters.minPrice === range.min && filters.maxPrice === range.max;
    set(same ? { minPrice: 0, maxPrice: 0 } : { minPrice: range.min, maxPrice: range.max });
  };

  return (
    <div className="space-y-8">
      {!lockedCategory && (
        <div>
          <p className="eyebrow">Category</p>
          <div className="mt-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => set({ category: "" })}
              className={cn(
                "text-left text-sm transition-colors",
                !filters.category ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              All categories
            </button>
            {CATEGORY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => set({ category: option })}
                className={cn(
                  "text-left text-sm transition-colors",
                  filters.category === option
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="eyebrow">Price</p>
        <div className="mt-3 flex flex-col gap-1.5">
          {PRICE_RANGES.map((range) => {
            const active = filters.minPrice === range.min && filters.maxPrice === range.max;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => chooseRange(range)}
                className={cn(
                  "text-left text-sm transition-colors",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="eyebrow">Customer rating</p>
        <div className="mt-3 flex flex-col gap-1.5">
          {RATING_OPTIONS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => set({ rating: filters.rating === value ? 0 : value })}
              className={cn(
                "text-left text-sm transition-colors",
                filters.rating === value
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {value}★ & above
            </button>
          ))}
        </div>
      </div>

      {brands.length > 0 && (
        <div>
          <p className="eyebrow">Brand</p>
          <div className="mt-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => set({ brand: "" })}
              className={cn(
                "text-left text-sm transition-colors",
                !filters.brand ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              All brands
            </button>
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => set({ brand })}
                className={cn(
                  "text-left text-sm transition-colors",
                  filters.brand === brand
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!filters.inStock}
          onChange={(e) => set({ inStock: e.target.checked })}
          className="accent-[#2C1E14]"
        />
        In stock only
      </label>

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
          })
        }
        className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Clear filters
      </button>
    </div>
  );
}