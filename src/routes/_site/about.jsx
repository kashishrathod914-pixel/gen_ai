import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Leaf, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { STORY_IMAGE } from "@/data/catalog";

export const Route = createFileRoute("/_site/about")({
  head: () => ({
    meta: [
      { title: "About NEXORA — Discover More. Shop Better." },
      {
        name: "description",
        content:
          "NEXORA is a new kind of shopping house: fewer, better pieces across fashion, sound, skin and home, priced honestly.",
      },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Fewer, better things",
    body: "We buy in small batches and only from makers we would buy from ourselves. If it does not earn its place, it does not go live.",
  },
  {
    icon: Sparkles,
    title: "Honest prices",
    body: "Real discounts on real prices — the original price is always shown, and it is never inflated to look like a deal.",
  },
  {
    icon: Leaf,
    title: "Considered packaging",
    body: "Recycled, plastic-free wrapping, hand-packed in Bengaluru, with a return label in every box.",
  },
];

function AboutPage() {
  return (
    <div className="pb-8">
      <section className="container-x grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" /> Our story
          </p>
          <h1 className="display-title mt-5 text-[clamp(2.4rem,5vw,4rem)]">
            A new house,
            <br />
            built on <span className="italic text-accent">trust</span>
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            NEXORA started with a simple frustration: shopping online meant choosing between
            things that looked expensive and things that were worth the money. We wanted both —
            beautiful objects, honestly priced, delivered without fuss.
          </p>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            So we built a small house instead of a big marketplace. Five worlds, a tight edit, and
            a promise that every piece is authentic, inspected by hand and easy to return.
          </p>
          <Link
            to="/shop"
            className="mt-9 inline-flex h-14 items-center gap-3 rounded-full bg-primary px-8 text-[12px] uppercase tracking-[0.16em] text-primary-foreground"
          >
            Shop the collection <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-hidden rounded-[36px]">
          <Image
            src={STORY_IMAGE}
            alt="Sunlit NEXORA boutique interior with warm ivory walls and espresso shelving"
            className="h-[340px] w-full object-cover sm:h-[480px]"
          />
        </div>
      </section>

      <section className="bg-secondary/50 py-16">
        <div className="container-x">
          <h2 className="display-title text-[clamp(1.9rem,3.4vw,2.8rem)]">What we stand for</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, body }) => (
              <div key={title}>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-xl">{title}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            { value: "12,000+", label: "Orders delivered" },
            { value: "4.8 / 5", label: "Average rating" },
            { value: "2–4 days", label: "Typical delivery" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[26px] border border-border/70 bg-card p-8 text-center">
              <p className="font-display text-4xl">{stat.value}</p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}