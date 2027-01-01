import type { AppKey } from "./app-facts";
import type { Duty } from "./duty-list";

/** Who the site speaks to, in the order of the tabs. */
export const FIELDS = ["trade", "townHall", "office", "security"] as const;
export type Field = (typeof FIELDS)[number];

export const DAY = ["first", "second", "third", "fourth"] as const;

interface FieldFacts {
  /** Its address below /industries. */
  slug: string;
  /** The apps it has open every day. The first one shows its screen. */
  apps: readonly AppKey[];
  /** The app behind each moment of its day. */
  day: Record<(typeof DAY)[number], AppKey>;
  /** What its people ask about law and accountant. */
  duties: readonly Duty[];
}

export const FIELD_FACTS: Record<Field, FieldFacts> = {
  trade: {
    slug: "trades",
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
    day: {
      first: "projects",
      second: "inventory",
      third: "sales",
      fourth: "businessDocuments",
    },
    duties: ["eInvoice", "datev", "move"],
  },
  townHall: {
    slug: "town-hall",
    apps: [
      "projects",
      "contracts",
      "documents",
      "hr",
      "purchasing",
      "expenses",
      "newsletter",
      "contacts",
    ],
    day: {
      first: "contracts",
      second: "projects",
      third: "documents",
      fourth: "hr",
    },
    duties: ["eInvoice", "gobd", "move"],
  },
  office: {
    slug: "office",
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
    day: {
      first: "aiChat",
      second: "documents",
      third: "contracts",
      fourth: "projects",
    },
    duties: ["datev", "eInvoice", "elster"],
  },
  security: {
    slug: "security",
    apps: ["projects", "aiChat", "documents", "hr", "contracts", "messenger"],
    day: {
      first: "projects",
      second: "aiChat",
      third: "documents",
      fourth: "hr",
    },
    duties: [],
  },
};

export function fieldOfSlug(slug: string): Field | undefined {
  return FIELDS.find((field) => FIELD_FACTS[field].slug === slug);
}
