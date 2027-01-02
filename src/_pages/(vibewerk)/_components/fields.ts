import type { AppKey, Screen } from "./app-facts";
import type { Duty } from "./duty-list";

/** Who the site speaks to, in the order of the tabs. */
export const FIELDS = ["trade", "townHall", "office", "security"] as const;
export type Field = (typeof FIELDS)[number];

/** What only this trade has to know. The last one says what is missing. */
export const KNOW = ["first", "second", "missing"] as const;

interface FieldFacts {
  /** Its address below /industries. */
  slug: string;
  /** The screens that solve what hurts there. Their texts are in i18n. */
  screens: { first: Screen; second: Screen; third: Screen };
  /** The apps it has open every day, the one that solves its hook first. */
  apps: readonly AppKey[];
  /** What its people ask about law and accountant. */
  duties: readonly Duty[];
}

export const FIELD_FACTS: Record<Field, FieldFacts> = {
  trade: {
    slug: "trades",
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
    duties: ["eInvoice", "datev", "move"],
  },
  townHall: {
    slug: "town-hall",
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
    duties: ["datev", "eInvoice", "move"],
  },
  security: {
    slug: "security",
    screens: { first: "projects", second: "schedule", third: "reminder" },
    apps: ["projects", "documents", "contracts", "aiChat", "hr", "messenger"],
    duties: [],
  },
};

export function fieldOfSlug(slug: string): Field | undefined {
  return FIELDS.find((field) => FIELD_FACTS[field].slug === slug);
}
