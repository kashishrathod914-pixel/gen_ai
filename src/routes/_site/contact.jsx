import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Mail, MapPin, Phone } from "lucide-react";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — NEXORA" },
      { name: "description", content: "Questions about an order, a return or a product? Talk to the NEXORA care team." },
    ],
  }),
  component: ContactPage,
});

const EMPTY = { name: "", email: "", subject: "", message: "" };

function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message");
      return;
    }
    setSending(true);
    try {
      await base44.entities.ContactMessage.create({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSent(true);
      setForm(EMPTY);
    } catch {
      toast.error("We could not send that message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container-x py-14">
      <div className="max-w-xl">
        <p className="eyebrow flex items-center gap-3">
          <span className="h-px w-8 bg-accent" /> We are here
        </p>
        <h1 className="display-title mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)]">Contact us</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
          A question about sizing, delivery or a return? Send a note and our care team will reply
          within one working day.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-[28px] border border-border/70 bg-card p-6 sm:p-8">
          {sent ? (
            <div className="py-10 text-center">
              <p className="font-display text-2xl">Message received</p>
              <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
                Thank you — we have your note and will reply to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 h-11 rounded-full border border-border px-6 text-[11px] uppercase tracking-[0.14em]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
                <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
              </div>
              <Field label="Subject" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} />
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Message</span>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={6}
                  required
                  className="mt-1.5 w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent"
                />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="h-12 rounded-full bg-primary px-8 text-[11px] uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-60"
              >
                {sending ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-4">
          {[
            { icon: Mail, label: "Email", value: "care@nexora.shop", href: "mailto:care@nexora.shop" },
            { icon: Phone, label: "Phone", value: "+91 90000 12345", href: "tel:+919000012345" },
            { icon: MapPin, label: "Studio", value: "14 Lavelle Road, Bengaluru 560001" },
          ].map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="rounded-[22px] border border-border/70 bg-card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-accent">
                <Icon className="h-4 w-4" />
              </span>
              <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
              {href ? (
                <a href={href} className="mt-1 block text-sm hover:text-accent">{value}</a>
              ) : (
                <p className="mt-1 text-sm">{value}</p>
              )}
            </div>
          ))}
          <div className="rounded-[22px] bg-secondary/60 p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Support hours</p>
            <p className="mt-2 text-sm">Monday to Saturday, 10am – 7pm IST</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-12 w-full rounded-2xl border border-border bg-background px-4 text-sm outline-none focus:border-accent"
      />
    </label>
  );
}