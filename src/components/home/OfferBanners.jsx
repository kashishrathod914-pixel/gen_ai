import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function OfferBanners() {
  return (
    <section className="container-x py-12 lg:py-16">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-[32px] bg-primary p-8 text-primary-foreground sm:p-12">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-accent/30" />
          <div className="absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-accent/10 blur-2xl" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-accent">The Season Edit</p>
          <h3 className="mt-4 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
            Up to 40% off
            <br />
            winter favourites
          </h3>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/65">
            Cashmere, silk and quiet gold — reduced for a short window only.
          </p>
          <Link
            to="/shop"
            search={{ sort: "discount" }}
            className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[11px] uppercase tracking-[0.16em] text-primary transition-transform hover:-translate-y-0.5"
          >
            Shop the edit
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-[32px] border border-border bg-secondary p-8 sm:p-12">
          <div className="absolute -right-12 top-8 h-40 w-40 rounded-full border border-accent/40" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-accent-foreground/60">
            Beauty ritual
          </p>
          <h3 className="mt-4 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
            Buy 2,
            <br />
            get 1 free
          </h3>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-foreground/65">
            Across all skincare and fragrance. Automatically applied at checkout.
          </p>
          <Link
            to="/category/$slug"
            params={{ slug: "beauty-skincare" }}
            className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[11px] uppercase tracking-[0.16em] text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            Shop beauty
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}