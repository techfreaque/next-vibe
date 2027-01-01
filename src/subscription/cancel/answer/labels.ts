/** The answers to the follow-up in words, for mails and figures. */

import { findModelName } from "next-vibe/agent/models/all-models";
import { formatAnswerPriceLabel } from "next-vibe/agent/models/pricing/price-label";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { FollowUpChoice } from "./db";
import { scopedTranslation } from "./i18n";
import { CHOICES, COST_CHOICES } from "./reasons";

const CHOICE_KEYS = [
  ...COST_CHOICES,
  ...Object.values(CHOICES).flat(),
] as const;

export function choiceLabel(
  { value, credits }: FollowUpChoice,
  locale: CountryLanguage,
): string {
  const key = CHOICE_KEYS.find((one) => one === value);
  if (key) {
    return scopedTranslation.scopedT(locale).t(`choice.${key}`);
  }
  const name = findModelName(value) ?? value;
  return credits === undefined
    ? name
    : `${name} (${formatAnswerPriceLabel(credits, locale)})`;
}
