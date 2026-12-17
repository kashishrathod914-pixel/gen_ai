import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import TrustMarquee from "@/components/home/TrustMarquee";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import ProductRail from "@/components/home/ProductRail";
import OfferBanners from "@/components/home/OfferBanners";
import QualityPromise from "@/components/home/QualityPromise";
import Testimonials from "@/components/home/Testimonials";
import Newsletter from "@/components/home/Newsletter";
import { useProducts } from "@/hooks/useProducts";
import { discountPercent } from "@/lib/format";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "NEXORA — Discover More. Shop Better." },
      {
        name: "description",
        content:
          "NEXORA is a curated house of quiet luxury: fashion, electronics, beauty, accessories and home pieces, chosen slowly and delivered beautifully.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { products } = useProducts({ sort: "popular" });

  const trending = products.filter((p) => p.tags?.includes("trending")).slice(0, 4);
  const bestsellers = products.filter((p) => p.tags?.includes("bestseller")).slice(0, 4);
  const arrivals = products.filter((p) => p.tags?.includes("new")).slice(0, 4);
  const deals = [...products]
    .sort(
      (a, b) =>
        discountPercent(b.price, b.original_price) - discountPercent(a.price, a.original_price)
    )
    .slice(0, 4);

  return (
    <>
      <Hero />
      <TrustMarquee />
      <CategoryShowcase />
      <ProductRail
        eyebrow="Deals of the week"
        title="The biggest savings right now"
        description="Extra 10% off your first order with code NEXORA10. These are the deepest discounts in the house this week."
        products={deals}
        to="/shop"
        search={{ sort: "discount" }}
      />
      <ProductRail
        eyebrow="Trending now"
        title="What everyone is adding to cart"
        products={trending}
        to="/shop"
        search={{ sort: "popular" }}
      />
      <OfferBanners />
      <QualityPromise />
      <ProductRail
        eyebrow="Best sellers"
        title="The pieces that keep selling out"
        products={bestsellers}
        to="/shop"
        search={{ sort: "popular" }}
      />
      <ProductRail
        eyebrow="New arrivals"
        title="Freshly added to the house"
        products={arrivals}
        to="/shop"
        search={{ sort: "newest" }}
      />
      <Testimonials />
      <Newsletter />
    </>
  );
}