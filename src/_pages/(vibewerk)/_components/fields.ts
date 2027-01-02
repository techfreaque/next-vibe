import type { AppKey, Screen } from "./app-facts";
import type { Duty } from "./duty-list";

/** Who the site speaks to, in the order of the tabs. */
export const FIELDS = ["trade", "townHall", "office", "security"] as const;
export type Field = (typeof FIELDS)[number];

/** The apps the AI built from one sentence. */
export type Example = "siteReport" | "snags" | "keys" | "calls" | "weakness";

/** Whose sentence the start page shows. A trade has another one on its page. */
export const START_EXAMPLES: Record<Field, Example> = {
  trade: "siteReport",
  townHall: "keys",
  office: "calls",
  security: "weakness",
};

/** What only this trade has to know. The last one says what is missing. */
export const KNOW = ["first", "second", "missing"] as const;

interface FieldFacts {
  /** Its address below /industries. */
  slug: string;
  /** The screens that solve what hurts there. Their texts are in i18n. */
  screens: { first: Screen; second: Screen; third: Screen };
  /** The apps it has open every day, the one that solves its hook first. */
  apps: readonly AppKey[];
  /** What the AI built for it. */
  example: Example;
  /** What its people ask about law and accountant. */
  duties: readonly Duty[];
}

export const FIELD_FACTS: Record<Field, FieldFacts> = {
  trade: {
    slug: "trades",
    example: "snags",
    screens: { first: "quotes", second: "timesheets", third: "invoices" },
    apps: [
      "projects",
      "sales",
      "businessDocuments",
      "inventory",
      "purchasing",
      "expenses",
      "hr",
      "contacts",
    ],
    duties: ["eInvoice", "books", "move"],
  },
  townHall: {
    slug: "town-hall",
    example: "keys",
    screens: { first: "projects", second: "timeOff", third: "bills" },
    apps: [
      "contracts",
      "projects",
      "documents",
      "hr",
      "purchasing",
      "bills",
      "expenses",
      "contacts",
    ],
    duties: ["move"],
  },
  office: {
    slug: "office",
    example: "calls",
    screens: { first: "contracts", second: "chat", third: "notifications" },
    apps: [
      "contracts",
      "aiChat",
      "businessDocuments",
      "messenger",
      "documents",
      "projects",
      "bank",
      "accounting",
    ],
    duties: ["books", "eInvoice", "move"],
  },
  security: {
    slug: "security",
    example: "weakness",
    screens: { first: "projects", second: "schedule", third: "reminder" },
    apps: ["projects", "documents", "contracts", "aiChat", "hr", "messenger"],
    duties: [],
  },
};

export function fieldOfSlug(slug: string): Field | undefined {
  return FIELDS.find((field) => FIELD_FACTS[field].slug === slug);
}
