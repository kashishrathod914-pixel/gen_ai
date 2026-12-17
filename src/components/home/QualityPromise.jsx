import { BadgeCheck, Sparkles, RotateCcw, ShieldCheck } from "lucide-react";

const POINTS = [
  {
    icon: BadgeCheck,
    title: "Authenticity guaranteed",
    body: "Every piece is sourced directly from the maker or an authorised partner. No grey stock, ever.",
  },
  {
    icon: Sparkles,
    title: "Hand-inspected twice",
    body: "Each order is checked by our team before it is wrapped, so what arrives is exactly what you saw.",
  },
  {
    icon: ShieldCheck,
    title: "Honest pricing",
    body: "Real discounts on real prices. We show you the original price, and we never inflate it first.",
  },
  {
    icon: RotateCcw,
    title: "7-day easy returns",
    body: "Not right for you? Arrange a return in a couple of taps and we will collect it.",
  },
];

export default function QualityPromise() {
  return (
    <section className="container-x py-12 lg:py-16">
      <div className="rounded-[32px] border border-border/70 surface-cream px-6 py-12 sm:px-10 lg:px-14">
        <div className="max-w-xl">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-accent" /> The quality promise
          </p>
          <h2 className="display-title mt-4 text-[clamp(1.9rem,3.4vw,3rem)]">
            Premium quality, at prices that make sense
          </h2>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map(({ icon: Icon, title, body }) => (
            <div key={title}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-lg">{title}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}