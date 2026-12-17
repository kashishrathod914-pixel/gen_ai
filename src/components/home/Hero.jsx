import { Link } from "@tanstack/react-router";
import { ArrowRight, Star } from "lucide-react";
import { Image } from "@/components/ui/image";
import { HERO_IMAGE } from "@/data/catalog";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-x grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1.02fr_1fr] lg:gap-14 lg:pb-20 lg:pt-16">
        <div className="animate-fade-up">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-10 bg-accent" /> The New Season Edit
          </p>
          <h1 className="display-title mt-6 text-[clamp(2.9rem,6.4vw,5.4rem)]">
            Quiet luxury,
            <br />
            <span className="italic text-accent">curated</span> for you.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            A considered house of objects — fluid silks, warm sound, skin rituals and quiet
            home pieces. Chosen slowly, delivered beautifully.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-primary px-8 text-[12px] uppercase tracking-[0.18em] text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              Shop Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/categories"
              className="inline-flex h-14 items-center rounded-full border border-primary/20 px-8 text-[12px] uppercase tracking-[0.18em] transition-colors hover:border-primary"
            >
              Explore Categories
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-border pt-6">
            <div>
              <p className="font-display text-2xl">4.8</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Average rating
              </p>
            </div>
            <span className="h-8 w-px bg-border" />
            <div>
              <p className="font-display text-2xl">12k+</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Happy customers
              </p>
            </div>
            <span className="h-8 w-px bg-border" />
            <div>
              <p className="font-display text-2xl">48h</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Metro delivery
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-[36px]">
            <Image
              src={HERO_IMAGE}
              alt="Champagne perfume bottle and silk on limestone — NEXORA seasonal still life"
              className="h-[320px] w-full object-cover animate-soft-zoom sm:h-[440px] lg:h-[560px]"
            />
          </div>

          <div className="absolute -bottom-6 left-4 w-[220px] rounded-[22px] border border-border/60 bg-background/90 p-4 backdrop-blur-xl card-lux sm:left-6">
            <div className="flex items-center gap-1 text-accent">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="h-3 w-3 fill-accent" />
              ))}
            </div>
            <p className="mt-2 text-[13px] leading-snug">
              “Arrived wrapped like a gift — the fabric is extraordinary.”
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Ananya R. · Bengaluru
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}