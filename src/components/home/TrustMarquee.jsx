import { PROMISES } from "@/data/catalog";

export default function TrustMarquee() {
  const items = [...PROMISES, ...PROMISES];
  return (
    <div className="border-y border-border bg-secondary/60 py-3.5">
      <div className="flex overflow-hidden">
        <div className="flex min-w-full shrink-0 animate-marquee items-center gap-10 whitespace-nowrap pr-10">
          {items.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground"
            >
              <span className="text-accent">◆</span>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}