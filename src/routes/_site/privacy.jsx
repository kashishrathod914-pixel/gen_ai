import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_site/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — NEXORA" },
      { name: "description", content: "How NEXORA collects, uses and protects your personal information." },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS = [
  {
    title: "Information we collect",
    body: "When you create an account we collect your name and email address. When you place an order we collect your delivery address, phone number and order details. We never collect or store your card details — payments are handled by our payment provider when online payments are enabled.",
  },
  {
    title: "How we use your information",
    body: "To process and deliver your orders, to keep you updated about their status, to handle returns and support requests, and — only if you subscribe — to send you our newsletter. We do not sell your data to anyone.",
  },
  {
    title: "Who can see your data",
    body: "Your account, addresses and order history are visible only to you and to the NEXORA team members who need them to fulfil your order. Our staff access is limited and logged.",
  },
  {
    title: "Payments",
    body: "Cash on Delivery is available today. When online payments go live they will be processed by a certified payment gateway; NEXORA never sees or stores your full card number.",
  },
  {
    title: "Cookies and storage",
    body: "We use your browser's local storage to remember your recently viewed products and your session. We do not use third-party advertising trackers on this site.",
  },
  {
    title: "Your rights",
    body: "You can ask us for a copy of the data we hold about you, request a correction, or ask us to delete your account and its data. Write to care@nexora.shop and we will respond within 30 days.",
  },
  {
    title: "Retention",
    body: "Order records are kept for as long as required for accounting and tax purposes. Account data is deleted when you close your account, except where we are legally required to retain it.",
  },
];

function PrivacyPage() {
  return (
    <div className="container-x py-14">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display-title mt-4 text-[clamp(2.2rem,4.4vw,3.4rem)]">Privacy policy</h1>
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

        <div className="mt-12 rounded-[24px] bg-secondary/60 p-6">
          <p className="text-sm">
            Questions about your data? Email{" "}
            <a href="mailto:care@nexora.shop" className="underline underline-offset-4">
              care@nexora.shop
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}