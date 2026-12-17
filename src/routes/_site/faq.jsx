import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_site/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — NEXORA" },
      { name: "description", content: "Delivery, returns, payments and product questions answered." },
    ],
  }),
  component: FaqPage,
});

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Orders are packed within 24 hours. Metro cities usually receive their order in 2–3 working days, and the rest of India in 3–5 working days. You will get tracking details by email as soon as your parcel leaves us.",
  },
  {
    q: "Is delivery free?",
    a: "Delivery is free on all orders above ₹1,999. Below that, a flat ₹99 delivery charge applies. The exact amount is always shown in your cart before you pay.",
  },
  {
    q: "How do returns work?",
    a: "You have 7 days from delivery to request a return. Write to care@nexora.shop with your order number and we will arrange a pickup. Items should be unused and in their original packaging. Beauty products must be unopened for hygiene reasons.",
  },
  {
    q: "What payment methods can I use?",
    a: "Cash on Delivery is available across India right now. Online payment by card, UPI and netbanking is being set up and will appear at checkout once it is live — we will never mark an online payment as successful before the gateway confirms it.",
  },
  {
    q: "Are your products authentic?",
    a: "Yes. Every piece is bought directly from the maker or an authorised distributor. Each order is inspected twice by our team before it is wrapped, and every box includes a quality card.",
  },
  {
    q: "Can I use more than one coupon?",
    a: "One coupon per order. If a code is not valid for your cart — for example, your order is below the minimum value — the cart will tell you exactly why.",
  },
  {
    q: "How do I track my order?",
    a: "Sign in and open Account → Orders. Every order shows its live status — Placed, Packed, Shipped or Delivered — along with the full receipt.",
  },
  {
    q: "Do you ship internationally?",
    a: "Not yet. NEXORA currently ships within India only. Join the newsletter and we will tell you the moment that changes.",
  },
];

function FaqPage() {
  return (
    <div className="container-x py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Help centre</p>
        <h1 className="display-title mt-4 text-[clamp(2.2rem,4.4vw,3.4rem)]">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Everything about delivery, returns and payments. Still stuck? Our care team replies
          within a working day.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl">
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((item, index) => (
            <AccordionItem
              key={item.q}
              value={`item-${index}`}
              className="rounded-[20px] border border-border/70 bg-card px-6"
            >
              <AccordionTrigger className="py-5 text-left text-[15px] font-medium hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-[14px] leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-10 rounded-[26px] bg-secondary/60 p-8 text-center">
          <p className="font-display text-2xl">Still have a question?</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Write to us and a real person will answer.
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-7 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
          >
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}