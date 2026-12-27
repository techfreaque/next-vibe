import type { ChatModelOption } from "next-vibe/agent/ai-stream/models";
import {
  CHAT_MESSAGE_PRICE_REFERENCE,
  estimateReferenceChatTurnCredits,
  getEstimatedImageOutputTokens,
} from "next-vibe/agent/models/models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import { formatCreditEstimate } from "@/products/credit-money";

export interface SkillMessagePrice {
  credits: number;
  creditLabel: string;
  basis: { input: string; output: string; includesImage: boolean } | null;
  /**
   * Set only for the metered owner whose turn runs on their own subscription
   * (Claude Code, Codex, Antigravity): no credits are charged. Absent for
   * every other viewer, so their loader data stays unchanged.
   */
  ownerSubscription?: string;
}

/**
 * Per-message price of `model`. `ownerSubscription` is the subscription name
 * of the route the owner's own turn runs on (getOwnerChatPriceRoute +
 * ownerSubscriptionName); null for every other viewer and paid routes.
 */
export function getSkillMessagePrice(
  model: ChatModelOption,
  locale: CountryLanguage,
  ownerSubscription: string | null = null,
): SkillMessagePrice {
  if (ownerSubscription !== null) {
    return { credits: 0, creditLabel: "", basis: null, ownerSubscription };
  }
  const credits = estimateReferenceChatTurnCredits(model);
  const creditLabel = formatCreditEstimate(credits, locale);
  if (typeof model.creditCost === "number") {
    return { credits, creditLabel, basis: null };
  }

  const formatter = new Intl.NumberFormat(toIntlLocale(locale));
  return {
    credits,
    creditLabel,
    basis: {
      input: formatter.format(CHAT_MESSAGE_PRICE_REFERENCE.inputTokens),
      output: formatter.format(CHAT_MESSAGE_PRICE_REFERENCE.outputTokens),
      includesImage: getEstimatedImageOutputTokens(model) > 0,
    },
  };
}
