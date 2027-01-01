import { defineSite } from "next-vibe/core/site/define-site";

export const site = defineSite({
  name: "Vibewerk",
  domain: "nextvibe.dev",
  // The mailbox of the operator. The domain has none of its own yet.
  mail: "hi@unbottled.ai",
  images: {
    share: "/images/vibewerk/share.jpg",
    mark: "/images/vibewerk/icon-512.png",
    icon: "/images/vibewerk/icon.svg",
    iconFallback: "/images/vibewerk/icon.ico",
    touchIcon: "/images/vibewerk/touch-180.png",
    app192: "/images/vibewerk/icon-192.png",
    app512: "/images/vibewerk/icon-512.png",
    maskable192: "/images/vibewerk/maskable-192.png",
    maskable512: "/images/vibewerk/maskable-512.png",
  },
  color: "#0b4350",
  languages: ["de", "en"],
  pages: ["(vibewerk)", "(account)", "(tools)", "(invoices)"],
  // What a customer gets. The public page shows exactly the apps in here.
  api: [
    "website",
    "invoicing",
    "sales",
    "purchasing",
    "bank",
    "accounting",
    "stock",
    "pointOfSale",
    "projects",
    "people",
    "documents",
    "support",
    "newsletter",
    "ai",
    "vibewerkCloud",
  ],
});
