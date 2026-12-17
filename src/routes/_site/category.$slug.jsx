import { createFileRoute, Link } from "@tanstack/react-router";
import ShopBrowser from "@/components/shop/ShopBrowser";
import { useCategories } from "@/hooks/useProducts";

export const Route = createFileRoute("/_site/category/$slug")({
  head: () => ({
    meta: [{ title: "Category — NEXORA" }],
  }),
  component: CategoryPage,
});

const SLUG_TO_NAME = {
  fashion: "Fashion",
  electronics: "Electronics",
  "beauty-skincare": "Beauty & Skincare",
  accessories: "Accessories",
  "home-lifestyle": "Home & Lifestyle",
};

function CategoryPage() {
  const { slug } = Route.useParams();
  const categories = useCategories();
  const category = categories.find((item) => item.slug === slug);
  const name = category?.name || SLUG_TO_NAME[slug] || "";

  return (
    <div className="pt-10">
      <div className="container-x pb-8">
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <Link to="/categories" className="hover:text-foreground">Categories</Link>
          <span>/</span>
          <span className="text-foreground">{name}</span>
        </nav>
        <h1 className="display-title mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)]">{name}</h1>
        {category?.tagline && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {category.tagline}
          </p>
        )}
      </div>
      <ShopBrowser lockedCategory={name} showSearch={false} />
    </div>
  );
}