import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin } from "lucide-react";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", to: "/shop" },
      { label: "Fashion", to: "/category/$slug", params: { slug: "fashion" } },
      { label: "Electronics", to: "/category/$slug", params: { slug: "electronics" } },
      { label: "Beauty & Skincare", to: "/category/$slug", params: { slug: "beauty-skincare" } },
      { label: "Accessories", to: "/category/$slug", params: { slug: "accessories" } },
      { label: "Home & Lifestyle", to: "/category/$slug", params: { slug: "home-lifestyle" } },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Contact Us", to: "/contact" },
      { label: "Careers", to: "/about" },
      { label: "Journal", to: "/about" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "FAQ", to: "/faq" },
      { label: "Shipping & Delivery", to: "/faq" },
      { label: "Returns", to: "/faq" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms & Conditions", to: "/terms" },
    ],
  },
];

const SOCIALS = [
  { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
  { icon: Facebook, label: "Facebook", href: "https://facebook.com" },
  { icon: Twitter, label: "X", href: "https://x.com" },
  { icon: Youtube, label: "YouTube", href: "https://youtube.com" },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="container-x py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="font-display text-3xl tracking-[0.22em]">NEXORA</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-primary-foreground/65">
              A curated house of quiet luxury — fashion, sound, skin and home, chosen one
              object at a time.
            </p>
            <div className="mt-6 space-y-2 text-sm text-primary-foreground/70">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent" /> care@nexora.shop
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent" /> +91 90000 12345
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" /> 14 Lavelle Road, Bengaluru 560001
              </p>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] uppercase tracking-[0.28em] text-accent">{col.title}</p>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      params={link.params}
                      className="text-sm text-primary-foreground/70 transition-colors hover:text-primary-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-primary-foreground/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-primary-foreground/50">
            © {new Date().getFullYear()} NEXORA. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-primary-foreground/20 transition-colors hover:border-accent hover:text-accent"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-primary-foreground/45">
            <span className="rounded border border-primary-foreground/20 px-2 py-1">UPI</span>
            <span className="rounded border border-primary-foreground/20 px-2 py-1">Visa</span>
            <span className="rounded border border-primary-foreground/20 px-2 py-1">Mastercard</span>
            <span className="rounded border border-primary-foreground/20 px-2 py-1">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}