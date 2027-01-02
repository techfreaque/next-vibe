import type { ChatModelOption } from "next-vibe/agent/ai-stream/models";
import { getEstimatedImageOutputTokens } from "next-vibe/agent/models/models";
import {
  answerPrice,
  type PageAnswers,
} from "next-vibe/agent/models/pricing/answer-price";
import { formatAnswerCredits } from "next-vibe/agent/models/pricing/price-label";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export interface SkillMessagePrice {
  modelId: string;
  credits: number;
  creditLabel: string;
  /** Null for a fixed price. */
  basis: { includesImage: boolean } | null;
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
  measured: PageAnswers,
  ownerSubscription: string | null = null,
): SkillMessagePrice {
  if (ownerSubscription !== null) {
    return {
      modelId: model.id,
      credits: 0,
      creditLabel: "",
      basis: null,
      ownerSubscription,
    };
  }
  const credits = answerPrice(model, measured);
  const creditLabel = formatAnswerCredits(credits, locale);
  if (typeof model.creditCost === "number") {
    return { modelId: model.id, credits, creditLabel, basis: null };
  }

  return {
    modelId: model.id,
    credits,
    creditLabel,
    basis: { includesImage: getEstimatedImageOutputTokens(model) > 0 },
  };
}
