import { defineSite } from "next-vibe/core/site/define-site";

export const site = defineSite({
  name: "Vibewerk",
  domain: "vibewerk.ai",
  pages: ["(vibewerk)", "(account)", "(tools)", "(invoices)"],
  api: [
    "website",
    "invoicing",
    "sales",
    "projects",
    "documents",
    "support",
    "ai",
    "vibewerkCloud",
  ],
});
