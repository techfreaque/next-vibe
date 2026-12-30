/**
 * Everyday words for cost accounts. "Parking" finds the account it belongs
 * to, whatever the chart of accounts calls it. The words of each kind of cost
 * lie in `i18n`: a word also finds longer words that start with it, "=" asks
 * for exactly this word.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { AccountSubtype, AccountType } from "../../enum";
import { scopedTranslation } from "./i18n";
import { translations as englishWords } from "./i18n/en";

/** The kinds of cost and the account subtype each belongs to without an account of its own. */
const TOPICS = [
  { topic: "goods", subtype: AccountSubtype.COGS },
  { topic: "wages", subtype: AccountSubtype.PAYROLL },
  { topic: "rent", subtype: AccountSubtype.RENT },
  { topic: "energy", subtype: AccountSubtype.UTILITIES },
  { topic: "office", subtype: AccountSubtype.OPEX },
  { topic: "phone", subtype: AccountSubtype.OPEX },
  { topic: "travel", subtype: AccountSubtype.OPEX },
  { topic: "software", subtype: AccountSubtype.OPEX },
  { topic: "meals", subtype: AccountSubtype.OPEX },
  { topic: "advertising", subtype: AccountSubtype.OPEX },
  { topic: "insurance", subtype: AccountSubtype.OPEX },
  { topic: "repairs", subtype: AccountSubtype.OPEX },
  { topic: "advice", subtype: AccountSubtype.OPEX },
  { topic: "bankFees", subtype: AccountSubtype.FINANCIAL_EXPENSE },
  { topic: "taxes", subtype: AccountSubtype.TAX_EXPENSE },
] as const;
type Topic = (typeof TOPICS)[number]["topic"];

/** From this length on a word also counts inside a compound: "Autoversicherung". */
const COMPOUND_LENGTH = 5;
/** Shorter input fits too many words to suggest anything while typing. */
const SHORTEST_INPUT = 3;

interface CostAccount {
  id: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
}

export interface EverydayCosts {
  /** The account for what was bought. Undefined when no word is known. */
  accountFor: (text: string) => string | undefined;
  /** Whether a search, even a half typed one, means this account. */
  suits: (accountId: string, search: string) => boolean;
  /** Where everything goes that has no account of its own. */
  generalAccount: string | undefined;
  matchedExamples: (accountId: string, search: string) => string | undefined;
  describedExamples: (
    accountId: string,
    description: string,
  ) => string | undefined;
  /** What a person would look for behind an account: "Parking, train, taxi". */
  examplesOf: (accountId: string, count?: number) => string | undefined;
}

function plainWords(text: string): string[] {
  return text
    .toLowerCase()
    .replaceAll("ß", "ss")
    .replaceAll("ł", "l")
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .split(/[^\p{L}\p{M}\p{N}=]+/u)
    .filter(Boolean);
}

/** How well a word of a person fits a known word. Longer ones say more. */
function fit(word: string, known: string): number {
  if (known.startsWith("=")) {
    return word === known.slice(1) ? word.length : 0;
  }
  return word.startsWith(known) ||
    (known.length >= COMPOUND_LENGTH && word.includes(known))
    ? known.length
    : 0;
}

export function everydayCosts(
  accounts: readonly CostAccount[],
  locale: CountryLanguage,
): EverydayCosts {
  const { t } = scopedTranslation.scopedT(locale);
  const known = TOPICS.map(({ topic }) => ({
    topic,
    // People also write "Taxi" or "Software" in a language that is not theirs.
    words: plainWords(`${t(`${topic}.words`)} ${englishWords[topic].words}`),
  }));
  const topicOf = (text: string): Topic | undefined => {
    let best: { topic: Topic; score: number } | undefined;
    for (const word of plainWords(text)) {
      for (const { topic, words } of known) {
        const score = Math.max(...words.map((entry) => fit(word, entry)));
        if (score > (best?.score ?? 0)) {
          best = { topic, score };
        }
      }
    }
    return best?.topic;
  };

  const costs = accounts
    .filter(({ type }) => type === AccountType.EXPENSE)
    .toSorted((a, b) => (a.code < b.code ? -1 : 1))
    .map((account) => ({ ...account, topic: topicOf(account.name) }));
  const general =
    costs.find(
      ({ subtype, topic }) => subtype === AccountSubtype.OPEX && !topic,
    ) ?? costs.find(({ subtype }) => subtype === AccountSubtype.OPEX);
  const byTopic = new Map<Topic, string>();
  for (const { topic, subtype } of TOPICS) {
    const account =
      costs.find((cost) => cost.topic === topic && cost.subtype === subtype) ??
      costs.find((cost) => cost.topic === topic) ??
      costs.find(
        (cost) =>
          subtype !== AccountSubtype.OPEX &&
          cost.subtype === subtype &&
          !cost.topic,
      ) ??
      general;
    if (account) {
      byTopic.set(topic, account.id);
    }
  }

  const matchingTopics = (accountId: string, search: string): Topic[] => {
    const typed = plainWords(search);
    return known
      .filter(
        ({ topic, words }) =>
          byTopic.get(topic) === accountId &&
          typed.some((word) =>
            words.some(
              (entry) =>
                fit(word, entry) > 0 ||
                (word.length >= SHORTEST_INPUT &&
                  entry.replace("=", "").startsWith(word)),
            ),
          ),
      )
      .map(({ topic }) => topic);
  };

  return {
    accountFor: (text) => {
      const topic = topicOf(text);
      return topic && byTopic.get(topic);
    },
    suits: (accountId, search) => matchingTopics(accountId, search).length > 0,
    matchedExamples: (accountId, search) => {
      const topic = matchingTopics(accountId, search)[0];
      return topic ? t(`${topic}.examples`) : undefined;
    },
    describedExamples: (accountId, description) => {
      const topic = topicOf(description);
      const namedTopic = costs.find(({ id }) => id === accountId)?.topic;
      return topic &&
        (!namedTopic || namedTopic === topic) &&
        byTopic.get(topic) === accountId
        ? t(`${topic}.examples`)
        : undefined;
    },
    generalAccount: general?.id,
    examplesOf: (accountId, count) => {
      const topics = TOPICS.filter(
        ({ topic }) => byTopic.get(topic) === accountId,
      );
      const subtype = costs.find(({ id }) => id === accountId)?.subtype;
      // A short label should describe the account before any fallback topics.
      const examples =
        count === undefined
          ? topics
          : topics.toSorted(
              (a, b) =>
                Number(b.subtype === subtype) - Number(a.subtype === subtype),
            );
      return (
        examples
          .slice(0, count)
          .map(({ topic }) => t(`${topic}.examples`))
          .join(", ") || undefined
      );
    },
  };
}
