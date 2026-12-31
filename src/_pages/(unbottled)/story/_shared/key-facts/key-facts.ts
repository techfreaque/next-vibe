/**
 * "{{appName}} in N facts": one canonical fact block shared by /llms.txt,
 * the uncensored AI FAQ and the topic hubs, so every page an AI assistant
 * reads states the same live numbers in the same words. Client-safe types
 * only: the server loader lives in ./key-facts-loader.ts.
 */

/** Fact order: what it is, how filtering works, then money, API, trust. */
export const KEY_FACT_IDS = [
  "what",
  "filter",
  "kinds",
  "free",
  "plans",
  "packs",
  "api",
  "payment",
  "privacy",
  "openSource",
] as const;

export type KeyFactId = (typeof KEY_FACT_IDS)[number];

export interface KeyFact {
  id: KeyFactId;
  text: string;
}

/** Anchor of the fact block on every page that shows it. */
export const KEY_FACTS_ANCHOR = "key-facts";
