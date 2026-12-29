/**
 * Display-time labels for template accounts.
 *
 * Template accounts are stored with one official name: the Slovak one for the
 * SK template, the English one for the standard chart. Viewers in other locales see a translated
 * label as long as the stored name was not renamed by the company.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";

import { OFFSET_CLEARING_ACCOUNT } from "../account/technical-accounts";
import { type CoaTemplatesTranslationKey, scopedTranslation } from "./i18n";
import { translations as enTranslations } from "./i18n/en";
import { skNodes } from "./sk";

/** Names of the standard chart as they are stored: its English labels. */
const standardNames: ReadonlyMap<string, string> = new Map(
  Object.entries(enTranslations.standard).map(([key, name]) => [
    `standard.${key}`,
    name,
  ]),
);

/** Accounts a module adds later on, by the English name they are stored under. */
const addedAccounts = {
  [OFFSET_CLEARING_ACCOUNT.name]: "added.offsetClearing",
  "Processor Clearing": "added.processorClearing",
  "Deferred Studio Credits": "added.prepaidCredits",
} as const satisfies Record<string, CoaTemplatesTranslationKey>;

function isAddedAccount(name: string): name is keyof typeof addedAccounts {
  return Object.hasOwn(addedAccounts, name);
}

/** Language whose label equals the stored official name, per template country. */
const TEMPLATE_LANGUAGE = { SK: "sk" } as const;

const skOfficialNames = new Map(skNodes.map((node) => [node.code, node.name]));

const labelKeys = new Set<string>([
  ...Object.keys(enTranslations.sk).map((key) => `sk.${key}`),
  ...standardNames.keys(),
]);

function isTemplateLabelKey(key: string): key is CoaTemplatesTranslationKey {
  return labelKeys.has(key);
}

/** Official template name for an account code, if the code is a template account. */
export function templateOfficialName(
  country: string | null | undefined,
  code: string,
): string | undefined {
  return country?.trim().toUpperCase() === "SK"
    ? skOfficialNames.get(code)
    : undefined;
}

/**
 * Localized label for a template account. Returns the stored name when the
 * account is not a template account, was renamed, or the viewer reads the
 * template's own language.
 */
export function templateAccountLabel(
  country: string | null | undefined,
  code: string,
  storedName: string,
  locale: CountryLanguage,
): string {
  const standardKey = `standard.a${code}`;
  if (
    standardNames.get(standardKey) === storedName &&
    isTemplateLabelKey(standardKey)
  ) {
    return scopedTranslation.scopedT(locale).t(standardKey);
  }
  if (isAddedAccount(storedName)) {
    return scopedTranslation.scopedT(locale).t(addedAccounts[storedName]);
  }
  const official = templateOfficialName(country, code);
  if (official === undefined || official !== storedName) {
    return storedName;
  }
  if (getLanguageFromLocale(locale) === TEMPLATE_LANGUAGE.SK) {
    return storedName;
  }
  const key = `sk.a${code.replace(".", "_")}`;
  if (!isTemplateLabelKey(key)) {
    return storedName;
  }
  return scopedTranslation.scopedT(locale).t(key);
}

/** Account rows of one company's report, named in the reader's language. */
export function labelTemplateAccounts<
  TRow extends { code: string; name: string },
>(
  company: { country: string | null },
  rows: readonly TRow[],
  locale: CountryLanguage,
): TRow[] {
  return rows.map((row) => ({
    ...row,
    name: templateAccountLabel(company.country, row.code, row.name, locale),
  }));
}
