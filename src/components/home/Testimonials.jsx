import { Quote } from "lucide-react";
import Rating from "@/components/product/Rating";
import { TESTIMONIALS } from "@/data/catalog";

export default function Testimonials() {
  return (
    <section className="bg-secondary/50 py-16 lg:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">Loved by our customers</p>
          <h2 className="display-title mt-4 text-[clamp(2rem,3.6vw,3.1rem)]">
            Notes from the people who shop with us
          </h2>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.name}
              className="flex h-full flex-col rounded-[26px] border border-border/70 bg-background p-7"
            >
              <Quote className="h-6 w-6 text-accent" />
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground/80">
                {item.quote}
              </blockquote>
              <figcaption className="mt-6 border-t border-border pt-4">
                <Rating value={item.rating} />
                <p className="mt-2 text-sm font-medium">{item.name}</p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {item.location}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}