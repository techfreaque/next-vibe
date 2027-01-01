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
  screens: { first: Screen; second: Screen };
  /** The apps it has open every day. */
  apps: readonly AppKey[];
  /** What its people ask about law and accountant. */
  duties: readonly Duty[];
}

export const FIELD_FACTS: Record<Field, FieldFacts> = {
  trade: {
    slug: "trades",
    screens: { first: "timesheets", second: "replenishment" },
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
    screens: { first: "projects", second: "timeOff" },
    apps: [
      "projects",
      "contracts",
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
    screens: { first: "projects", second: "chat" },
    apps: [
      "projects",
      "aiChat",
      "documents",
      "contracts",
      "businessDocuments",
      "contacts",
      "bank",
      "accounting",
    ],
    duties: ["datev", "eInvoice", "move"],
  },
  security: {
    slug: "security",
    screens: { first: "projects", second: "approval" },
    apps: ["projects", "aiChat", "documents", "hr", "contracts", "messenger"],
    duties: [],
  },
};

export function fieldOfSlug(slug: string): Field | undefined {
  return FIELDS.find((field) => FIELD_FACTS[field].slug === slug);
}
