/**
 * Ready sets of apps for a kind of work. A set only marks apps in advance:
 * nothing remembers it afterwards. A new one is an entry here plus its texts.
 */

import type { CategoryKey } from "@/generated/categories/registry";
import type { pathToAliasMap } from "@/generated/endpoints/alias-map-dev";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { scopedTranslation } from "../i18n";

type TextKey = (typeof scopedTranslation)["ScopedTranslationKey"];

export interface AppSet {
  /** Its texts are the keys `sets.<id>.name`, `.sentence`, `.firstDay`, `.words`. */
  id: TextKey extends infer Key
    ? Key extends `sets.${infer Id}.name`
      ? Id
      : never
    : never;
  apps: readonly CategoryKey[] | "all";
  /** The tool that `.firstDay` talks about. Without one the chat opens. */
  firstTool?: keyof typeof pathToAliasMap;
}

export const appSets = [
  {
    id: "shop",
    apps: [
      "pos",
      "products",
      "inventory",
      "purchasing",
      "businessDocuments",
      "bills",
      "bank",
      "accounting",
      "tax",
    ],
    firstTool: "products_catalog_create_POST",
  },
  {
    id: "freelancer",
    apps: [
      "businessDocuments",
      "contacts",
      "bills",
      "expenses",
      "bank",
      "projects",
      "aiChat",
    ],
    firstTool: "payment_invoice_create_POST",
  },
  {
    id: "trades",
    apps: [
      "businessDocuments",
      "contacts",
      "sales",
      "projects",
      "products",
      "inventory",
      "purchasing",
      "bills",
      "bank",
      "hr",
    ],
    firstTool: "payment_estimate_create_POST",
  },
  {
    id: "agency",
    apps: [
      "crm",
      "sales",
      "contacts",
      "projects",
      "businessDocuments",
      "contracts",
      "expenses",
      "hr",
      "aiChat",
    ],
    firstTool: "projects-project-create",
  },
  {
    id: "wholesale",
    apps: [
      "sales",
      "crm",
      "contacts",
      "products",
      "inventory",
      "purchasing",
      "businessDocuments",
      "bills",
      "bank",
      "accounting",
    ],
    firstTool: "sales-order-create",
  },
  {
    id: "practice",
    apps: [
      "contacts",
      "businessDocuments",
      "documents",
      "messenger",
      "bills",
      "bank",
      "hr",
    ],
    firstTool: "contacts-partner-create",
  },
  {
    id: "townHall",
    apps: [
      "support",
      "messenger",
      "documents",
      "contacts",
      "businessDocuments",
      "bills",
      "projects",
      "contracts",
      "hr",
    ],
    firstTool: "support-tickets-admin",
  },
  {
    id: "club",
    apps: [
      "contacts",
      "businessDocuments",
      "bank",
      "accounting",
      "documents",
      "newsletter",
    ],
    firstTool: "contacts-partner-create",
  },
  {
    id: "creator",
    apps: [
      "newsletter",
      "leads",
      "publishing",
      "businessDocuments",
      "aiChat",
      "skills",
    ],
    firstTool: "newsletter-overview",
  },
  {
    id: "privateAi",
    apps: ["aiChat", "ai", "skills", "documents"],
  },
  { id: "developer", apps: ["aiChat", "ai", "skills"] },
  {
    id: "wholeCompany",
    apps: "all",
    firstTool: "payment_invoice_create_POST",
  },
] as const satisfies readonly AppSet[];

const sets: readonly AppSet[] = appSets;

export type AppSetId = AppSet["id"];

/** What a person needs in any case to run their account or installation. */
const always: readonly string[] = [
  "accountSettings",
  "usersDirectory",
  "serviceHealth",
] satisfies CategoryKey[];

export function isAlwaysThere(key: string): boolean {
  return always.includes(key);
}

export function parseSetIds(value: string | undefined): AppSetId[] {
  const ids = value?.split(",") ?? [];
  return sets.filter(({ id }) => ids.includes(id)).map(({ id }) => id);
}

/** The apps of a set among those that exist for this person. */
export function appsOfSet(
  { apps }: AppSet,
  available: readonly string[],
): string[] {
  if (apps === "all") {
    return [...available];
  }
  return available.filter((key) => apps.some((app) => app === key));
}

/** Sets add up. */
export function appsOfSets(
  ids: readonly AppSetId[],
  available: readonly string[],
): string[] {
  const chosen = new Set(
    sets
      .filter(({ id }) => ids.includes(id))
      .flatMap((set) => appsOfSet(set, available)),
  );
  return available.filter((key) => chosen.has(key));
}

/** Without half of its apps a set is no use: a customer sees few of them. */
export function usefulSets(available: readonly string[]): readonly AppSet[] {
  return sets.filter((set) => {
    const wanted = set.apps === "all" ? sets.length : set.apps.length;
    return appsOfSet(set, available).length * 2 >= wanted;
  });
}

/**
 * The set that says most about the apps somebody has: its first thing to do
 * is offered after the setup. Nobody has to remember what was picked.
 */
export function closestSet(mine: readonly string[]): AppSet | undefined {
  let closest: { set: AppSet; size: number } | undefined;
  for (const set of sets) {
    if (
      set.apps !== "all" &&
      set.apps.length > (closest?.size ?? 0) &&
      set.apps.every((key) => mine.includes(key))
    ) {
      closest = { set, size: set.apps.length };
    }
  }
  return closest?.set;
}

const MIN_STEM = 4;

function wordsOf(text: string, locale: CountryLanguage): string[] {
  return text
    .toLocaleLowerCase(locale)
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => word.length > 1);
}

/** "bakeries" finds "bakery": both start with the same stem. */
function sameWord(typed: string, known: string): boolean {
  if (typed === known) {
    return true;
  }
  const stem = Math.max(MIN_STEM, Math.min(typed.length, known.length) - 2);
  return (
    typed.length >= MIN_STEM &&
    known.length >= MIN_STEM &&
    typed.slice(0, stem) === known.slice(0, stem)
  );
}

/** Items whose words match what was typed, the best match first. */
export function findByWords<T>(
  items: readonly T[],
  typed: string,
  locale: CountryLanguage,
  textOf: (item: T) => string,
): T[] {
  const words = wordsOf(typed, locale);
  const last = words.at(-1);
  return items
    .map((item) => {
      const known = wordsOf(textOf(item), locale);
      const hits = words.filter((word) =>
        known.some(
          (candidate) =>
            sameWord(word, candidate) ||
            (word === last && candidate.startsWith(word)),
        ),
      ).length;
      return { item, hits };
    })
    .filter(({ hits }) => hits > 0)
    .toSorted((a, b) => b.hits - a.hits)
    .map(({ item }) => item);
}

/** Sets by their name and the words people use for that work. */
export function findSets(
  items: readonly AppSet[],
  typed: string,
  locale: CountryLanguage,
): AppSet[] {
  const { t } = scopedTranslation.scopedT(locale);
  return findByWords(
    items,
    typed,
    locale,
    ({ id }) => `${t(`sets.${id}.name`)} ${t(`sets.${id}.words`)}`,
  );
}
