import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value) return;
    setSaving(true);
    try {
      await base44.entities.NewsletterSubscriber.create({ email: value });
      setDone(true);
      setEmail("");
    } catch {
      toast.error("We could not add you to the list. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="container-x py-16 lg:py-24">
      <div className="relative overflow-hidden rounded-[36px] bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12 lg:py-20">
        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
        <p className="relative text-[10px] uppercase tracking-[0.3em] text-accent">
          The NEXORA letter
        </p>
        <h2 className="relative mx-auto mt-5 max-w-lg font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-tight">
          Ten percent off, and first access to every drop
        </h2>
        <p className="relative mx-auto mt-4 max-w-md text-sm text-primary-foreground/65">
          One thoughtful email a week. New arrivals, private sales, and nothing else.
        </p>

        {done ? (
          <p className="relative mx-auto mt-8 max-w-sm rounded-full border border-accent/40 bg-accent/10 px-6 py-4 text-sm text-accent">
            You are on the list — use code NEXORA10 for 10% off your first order.
          </p>
        ) : (
          <form
            onSubmit={submit}
            className="relative mx-auto mt-9 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              className="min-h-[52px] flex-1 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 px-6 text-sm text-primary-foreground placeholder:text-primary-foreground/40 focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              disabled={saving}
              className="group flex h-[52px] items-center justify-center gap-2 rounded-full bg-accent px-7 text-[11px] uppercase tracking-[0.16em] text-primary disabled:opacity-60"
            >
              {saving ? "Joining…" : "Subscribe"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}