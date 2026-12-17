import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — NEXORA" },
      { name: "description", content: "The terms that apply when you shop with NEXORA." },
    ],
  }),
  component: TermsPage,
});

const SECTIONS = [
  {
    title: "About these terms",
    body: "By browsing or buying from NEXORA you agree to these terms. They apply to every order placed through this website.",
  },
  {
    title: "Orders and pricing",
    body: "All prices are in Indian Rupees and include applicable taxes. We show the original price alongside every discounted price. The final amount payable — including any delivery charge and coupon discount — is calculated securely on our server at the moment you place the order, and is shown to you before you confirm.",
  },
  {
    title: "Availability",
    body: "Stock levels are updated as orders are placed. If an item becomes unavailable after you order, we will contact you and refund any amount already paid for it.",
  },
  {
    title: "Payments",
    body: "Cash on Delivery is available. Online payment will be offered once a payment gateway is connected; an online payment is only ever treated as successful when the gateway itself confirms it. We never mark an order as paid without that confirmation.",
  },
  {
    title: "Delivery",
    body: "We dispatch within 24 hours of order confirmation and deliver within 2–5 working days depending on your location. Delivery timelines are estimates, not guarantees, and can be affected by courier delays or events outside our control.",
  },
  {
    title: "Returns and cancellations",
    body: "You may request a return within 7 days of delivery, or cancel an order before it is shipped. Items must be unused and in their original packaging. Opened beauty products cannot be returned for hygiene reasons.",
  },
  {
    title: "Coupons",
    body: "Coupons are valid for one use per order, cannot be combined, and may have a minimum order value, a maximum discount or an expiry date. We may withdraw a promotion at any time.",
  },
  {
    title: "Your account",
    body: "You are responsible for keeping your login details secure and for the accuracy of the information on your account. Let us know immediately if you suspect unauthorised use.",
  },
  {
    title: "Contact",
    body: "For anything relating to these terms, write to care@nexora.shop or call +91 90000 12345, Monday to Saturday, 10am – 7pm IST.",
  },
];

function TermsPage() {
  return (
    <div className="container-x py-14">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display-title mt-4 text-[clamp(2.2rem,4.4vw,3.4rem)]">Terms & conditions</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated 15 December 2026</p>

        <div className="mt-10 space-y-8">
          {SECTIONS.map((section, index) => (
            <section key={section.title}>
              <h2 className="font-display text-xl">
                {index + 1}. {section.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}