import { defineSite } from "next-vibe/core/site/define-site";

export const site = defineSite({
  name: "Vibewerk",
  domain: "nextvibe.dev",
  // The mailbox of the operator. The domain has none of its own yet.
  mail: "hi@unbottled.ai",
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
