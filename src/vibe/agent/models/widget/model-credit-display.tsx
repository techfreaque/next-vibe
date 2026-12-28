/**
 * Unified Model Credit Display Component
 * Handles ALL model types: chat, image, video, music, TTS, STT
 *
 * This component:
 * - Takes any AnyModelId as input (chat, image, video, music, TTS, STT)
 * - Calculates credit costs on the frontend using billing shape narrowing
 * - Shows detailed popover with per-type cost breakdown
 * - Supports both Badge and inline text display modes
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { Strong } from "next-vibe/ui/components/strong";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { createContext, type JSX, useContext } from "react";

import { averageUses } from "@/credits/answer-averages";
import { AnswerAveragesContext } from "@/credits/answer-averages-context";
import { usePriceLocale } from "@/products/account-currency";
import {
  CREDIT_VALUE_USD,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import {
  formatCreditColumn,
  formatCreditEstimate,
  formatCreditsAsMoney,
  formatCreditUnitPrice,
} from "@/products/credit-money";

import {
  chatModelOptionsIndex,
  getListedChatRoute,
  getOwnerChatPriceRoute,
} from "../../ai-stream/models";
import {
  useKnownProviderAvailability,
  useProviderAvailability,
} from "../../env-availability-store";
import { imageGenModelOptions } from "../../image-generation/models";
import { musicGenModelOptions } from "../../music-generation/models";
import {
  hasVariableSttPrice,
  sttModelOptions,
} from "../../speech-to-text/models";
import { ttsModelOptions } from "../../text-to-speech/models";
import { videoGenModelOptions } from "../../video-generation/models";
import type { AnyModelOptionWithVision } from "../all-models";
import { type ChatPriceBasis, estimateChatCredits } from "../chat-price";
import { scopedTranslation } from "../i18n";
import { mediaRefusalQuote } from "../media-refusal";
import {
  type AnyModelId,
  type AnyModelOption,
  calculateSttCreditCost,
  CHAT_MESSAGE_PRICE_REFERENCE,
  estimateTurnCredits,
  getEstimatedImageOutputTokens,
  getModelPrice,
  getModelPriceBasis,
  isOwnerViewer,
  listedTokenRateToCredits,
  ownerSubscriptionName,
  PRICE_REFERENCE_STT_SECONDS,
  PRICE_REFERENCE_TTS_CHARS,
  providerUsdToCredits,
} from "../models";
import { formatAnswerPriceLabel, formatChatPriceLabel } from "../price-label";
import { activeTokenRates } from "../token-tariffs";
import { MediaRefusalWarning } from "./media-refusal-warning";

/**
 * Props for ModelCreditDisplay component
 */
export interface ModelCreditDisplayProps {
  /** Any model ID - chat, image, video, music, TTS, STT */
  modelId: AnyModelId | string;

  /** Resolved provider option when the caller has already picked a route. */
  modelOption?: AnyModelOptionWithVision;

  /** Display variant - badge (default) or text */
  variant?: "badge" | "text";

  /** Badge style variant (only used when variant="badge") */
  badgeVariant?: "outline" | "secondary" | "default";

  /** Additional CSS classes */
  className?: string;

  /**
   * false = plain text, no breakdown popover. Use inside other buttons/rows
   * (a popover trigger can't nest inside a button). Defaults to true.
   */
  interactive?: boolean;

  /** User's locale for currency formatting */
  locale: CountryLanguage;

  /** Append the money equivalent ("≈ $0.04"). Defaults to true. */
  showMoney?: boolean;

  /** Extra classes for the money suffix, e.g. "hidden sm:inline" in tight rows */
  moneyClassName?: string;

  /**
   * The viewer is the metered instance owner. Routes on the owner's own
   * subscription (Claude Code, Codex, Antigravity) then show the subscription
   * instead of a credit price: the owner pays no credits there.
   */
  viewerIsOwner?: boolean;
  /** Beside a model name, for choosing a model: whole credits per answer. */
  perAnswer?: boolean;
  /** Only All Modes still asks for the bare figure; goes with its next edit. */
  compareChatPrices?: boolean;

  /** Lists for people: always 2 decimals. The model page has the rest. */
  rounded?: boolean;
  /** The list names the unit in its heading: show the figure alone. */
  numberOnly?: boolean;
}

/**
 * Find a model option by ID, checking all role-specific registries in order.
 */
function findModel(id: AnyModelId | string): AnyModelOption | undefined {
  const idStr: string = id;
  const chatIndex: Record<string, AnyModelOption | undefined> =
    chatModelOptionsIndex;
  const matchesId = (m: { id: string }): boolean => m.id === idStr;
  return (
    chatIndex[idStr] ??
    imageGenModelOptions.find(matchesId) ??
    musicGenModelOptions.find(matchesId) ??
    videoGenModelOptions.find(matchesId) ??
    ttsModelOptions.find(matchesId) ??
    sttModelOptions.find(matchesId)
  );
}

/** What the open chat tells about the price of its next message. */
export const ChatPriceContext = createContext<ChatPriceBasis | undefined>(
  undefined,
);

/**
 * The route the next request of the open chat runs on, for any model it could
 * be sent to: only a provider this instance has, and one that takes pictures
 * when the chat holds one. The bill uses the same route.
 */
export const ChatPriceRoute = createContext<
  ((modelId: string) => AnyModelOptionWithVision | undefined) | undefined
>(undefined);

// The catalog renders a price for every model, so share the formatter across rows.
const creditNumberFormats = new Map<CountryLanguage, Intl.NumberFormat>();

function creditNumberFormat(locale: CountryLanguage): Intl.NumberFormat {
  const existing = creditNumberFormats.get(locale);
  if (existing) {
    return existing;
  }
  const formatter = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 20,
  });
  creditNumberFormats.set(locale, formatter);
  return formatter;
}

export function ChatPriceComparisonNote({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const chatPrice = useContext(ChatPriceContext);
  const format = creditNumberFormat(locale);
  const { inputTokens, outputTokens } = CHAT_MESSAGE_PRICE_REFERENCE;
  return (
    <Span className="block text-xs leading-snug text-muted-foreground">
      {chatPrice?.turns.length
        ? t("creditDisplay.tokenBased.comparisonInChat")
        : t("creditDisplay.tokenBased.comparison", {
            input: format.format(inputTokens),
            output: format.format(outputTokens),
          })}
    </Span>
  );
}

/**
 * Unified component for displaying model credit costs across all model types.
 *
 * Usage:
 * ```tsx
 * <ModelCreditDisplay
 *   modelId={ChatModelId.CLAUDE_HAIKU_4_5}
 *   variant="badge"
 *   locale={locale}
 * />
 * <ModelCreditDisplay
 *   modelId={ImageGenModelId.DALL_E_3}
 *   variant="badge"
 *   locale={locale}
 * />
 * ```
 */
export function ModelCreditDisplay({
  modelId,
  modelOption,
  variant = "badge",
  badgeVariant = "secondary",
  className,
  locale,
  interactive = true,
  showMoney = true,
  moneyClassName,
  viewerIsOwner = false,
  perAnswer = false,
  compareChatPrices = false,
  rounded = false,
  numberOnly = false,
}: ModelCreditDisplayProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const currentChatPrice = useContext(ChatPriceContext);
  const chatPrice =
    (perAnswer || compareChatPrices) && !currentChatPrice?.turns.length
      ? undefined
      : currentChatPrice;
  const average = useContext(AnswerAveragesContext)?.[modelId];
  const priceLocale = usePriceLocale(locale);
  const numberFormatter = creditNumberFormat(locale);
  const formatNumber = (value: number): string => numberFormatter.format(value);
  const shown = (value: number): string =>
    rounded ? formatCreditColumn(value, locale) : formatNumber(value);
  const chatRoute = useContext(ChatPriceRoute);
  const availability = useKnownProviderAvailability();
  const model =
    chatRoute?.(modelId) ??
    modelOption ??
    (availability ? getListedChatRoute(modelId, availability) : undefined) ??
    findModel(modelId);

  // Credit value in the visitor's checkout currency (credit pack price)
  const creditValue = formatCreditUnitPrice(locale);
  const creditValueLine = t("creditDisplay.creditValue", {
    value: creditValue,
  });

  // ─── Billing shape narrowing & cost text ────────────────────────────────────

  let costText: string;
  let popoverContent: JSX.Element;
  /** Credits charged per unit shown in costText - drives the money hint */
  let costCredits = 0;
  /** The primary price is for a chat answer. */
  let perMessage = false;
  const subscription =
    viewerIsOwner && model ? ownerSubscriptionName(model) : null;

  if (subscription !== null) {
    costText = t("creditDisplay.subscription.badge");
    popoverContent = (
      <Div className="space-y-2">
        <Span className="font-semibold text-sm block">
          {t("creditDisplay.subscription.header", { subscription })}
        </Span>
        <Span className="text-xs text-muted-foreground block leading-relaxed">
          {t("creditDisplay.subscription.explanation")}
        </Span>
      </Div>
    );
  } else if (!model) {
    // Unknown model - show free
    costText = t("selector.free");
    popoverContent = (
      <Div className="space-y-2">
        <Span className="text-xs text-muted-foreground block">
          {t("selector.free")}
        </Span>
      </Div>
    );
  } else if (model.creditCostPerImage) {
    // Image generation (fixed cost per image)
    const cost = getModelPrice(model);
    costText = t("creditDisplay.badge.perImg", { cost: shown(cost) });
    costCredits = cost;

    popoverContent = (
      <Div className="space-y-4">
        <Div className="space-y-1.5">
          <Span className="font-semibold text-sm block">{model.name}</Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.imageHeader")}
          </Span>
        </Div>
        <Div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("creditDisplay.media.costPerImage")}
          </Span>
          <Span className="text-sm font-bold">{costText}</Span>
        </Div>
        <Div className="space-y-2">
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.imageDescription")}
          </Span>
        </Div>
        <Div className="pt-3 border-t">
          <Span className="text-xs text-muted-foreground block">
            {creditValueLine}
          </Span>
        </Div>
      </Div>
    );
  } else if (model.creditCostPerClip !== undefined) {
    // Music/audio generation (fixed cost per clip)
    const cost = getModelPrice(model);
    costText = t("creditDisplay.badge.perClip", { cost: shown(cost) });
    costCredits = cost;

    popoverContent = (
      <Div className="space-y-4">
        <Div className="space-y-1.5">
          <Span className="font-semibold text-sm block">{model.name}</Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.musicHeader")}
          </Span>
        </Div>
        <Div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("creditDisplay.media.costPerClipMusic")}
          </Span>
          <Span className="text-sm font-bold">{costText}</Span>
        </Div>
        <Div className="space-y-2">
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.clipDescription")}
          </Span>
        </Div>
        <Div className="pt-3 border-t">
          <Span className="text-xs text-muted-foreground block">
            {creditValueLine}
          </Span>
        </Div>
      </Div>
    );
  } else if (
    model.creditCostPerSecond !== undefined &&
    model.defaultDurationSeconds !== undefined
  ) {
    // Video generation (cost per second × default duration)
    const duration = model.defaultDurationSeconds;
    const totalCost = getModelPrice(model);
    const displayCostPerSecond =
      Math.round(
        providerUsdToCredits(
          model.creditCostPerSecond * CREDIT_VALUE_USD,
          model.apiProvider,
        ) * 10000,
      ) / 10000;
    // Name the clip length: a 4 s and a 10 s default clip are not comparable
    // as bare "per clip" prices.
    costText = t("kind.price.perVideoSeconds", {
      cost: shown(totalCost),
      seconds: formatNumber(duration),
    });
    costCredits = totalCost;

    popoverContent = (
      <Div className="space-y-4">
        <Div className="space-y-1.5">
          <Span className="font-semibold text-sm block">{model.name}</Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.videoHeader")}
          </Span>
        </Div>
        <Div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("creditDisplay.media.costPerClip")}
          </Span>
          <Span className="text-sm font-bold">{costText}</Span>
        </Div>
        <Div className="space-y-2">
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.videoBreakdown", {
              costPerSecond: formatNumber(displayCostPerSecond),
              duration: formatNumber(duration),
              total: formatNumber(totalCost),
            })}
          </Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.videoDescription", {
              duration: formatNumber(duration),
            })}
          </Span>
        </Div>
        <Div className="pt-3 border-t">
          <Span className="text-xs text-muted-foreground block">
            {creditValueLine}
          </Span>
        </Div>
      </Div>
    );
  } else if (model.creditCostPerCharacter !== undefined) {
    // TTS (cost per character) - badge shows average cost like LLMs
    const avgCost = getModelPrice(model); // average for ~600 chars
    const costPerCharWithMarkup = providerUsdToCredits(
      model.creditCostPerCharacter * CREDIT_VALUE_USD,
      model.apiProvider,
    );
    const ttsScenarios = [
      { name: "creditDisplay.media.ttsScenarios.short" as const, chars: 200 },
      {
        name: "creditDisplay.media.ttsScenarios.medium" as const,
        chars: PRICE_REFERENCE_TTS_CHARS,
      },
      { name: "creditDisplay.media.ttsScenarios.long" as const, chars: 2000 },
    ];
    // Voices compare per 1,000 characters (the rate every TTS vendor
    // publishes); a "per message" figure hid which reference length it meant.
    const basis = getModelPriceBasis(model);
    const per1k = basis.unit === "characters" ? basis.per1kCharacters : avgCost;
    costText = t("kind.price.per1kChars", { cost: shown(per1k) });
    costCredits = per1k;

    popoverContent = (
      <Div className="space-y-4">
        <Div className="space-y-1.5">
          <Span className="font-semibold text-sm block">{model.name}</Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.ttsHeader")}
          </Span>
        </Div>
        <Div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("creditDisplay.media.ttsPricing")}
          </Span>
          <Span className="text-sm font-bold">
            {t("creditDisplay.badge.ratePerChar", {
              rate: formatNumber(
                Math.round(costPerCharWithMarkup * 10000) / 10000,
              ),
            })}
          </Span>
        </Div>
        <Div className="space-y-2.5">
          <Span className="text-xs font-medium text-muted-foreground block">
            {t("creditDisplay.tokenBased.examplesLabel")}
          </Span>
          <Div className="space-y-2">
            {ttsScenarios.map((scenario, idx) => {
              const cost =
                Math.round(scenario.chars * costPerCharWithMarkup * 10) / 10;
              return (
                <Div
                  key={idx}
                  className="flex items-start justify-between text-xs p-2 rounded-md hover:bg-muted/30 transition-colors"
                >
                  <Div className="flex-1 space-y-0.5">
                    <Span className="font-medium">{t(scenario.name)}</Span>
                    <Span className="text-muted-foreground block text-xs leading-tight">
                      {t("creditDisplay.badge.approxChars", {
                        count: formatNumber(scenario.chars),
                      })}
                    </Span>
                  </Div>
                  <Span className="font-mono font-semibold text-sm">
                    {cost === 0
                      ? t("creditDisplay.badge.lessThanMin")
                      : formatNumber(cost)}
                  </Span>
                </Div>
              );
            })}
          </Div>
        </Div>
        <Div className="pt-3 border-t space-y-2">
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.ttsDescription")}
          </Span>
          <Span className="text-xs text-muted-foreground block">
            {creditValueLine}
          </Span>
        </Div>
      </Div>
    );
  } else if (
    model.creditCostPerSecond !== undefined &&
    model.defaultDurationSeconds === undefined
  ) {
    // STT (cost per second - no defaultDurationSeconds). A variable-price
    // route bills the provider's reported charge, but it still lists a rate:
    // show that rate as an estimate instead of hiding the price.
    const variablePrice = hasVariableSttPrice(model.id, model.apiProvider);
    const sttRoute = {
      apiProvider: model.apiProvider,
      creditCostPerSecond: model.creditCostPerSecond,
      minimumCreditsPerRequest:
        "minimumCreditsPerRequest" in model
          ? model.minimumCreditsPerRequest
          : undefined,
    };
    const avgCost = getModelPrice(model); // average for ~30s
    const costPerSecWithMarkup = providerUsdToCredits(
      model.creditCostPerSecond * CREDIT_VALUE_USD,
      model.apiProvider,
    );
    const sttScenarios = [
      { name: "creditDisplay.media.sttScenarios.short" as const, seconds: 15 },
      {
        name: "creditDisplay.media.sttScenarios.medium" as const,
        seconds: PRICE_REFERENCE_STT_SECONDS,
      },
      { name: "creditDisplay.media.sttScenarios.long" as const, seconds: 60 },
    ];
    // Transcription compares per minute of audio, not per guessed message.
    // The billing formula (per-request floor, rounding) is the single source.
    const perMinute = calculateSttCreditCost(sttRoute, 60);
    costText = t(
      variablePrice ? "kind.price.approxPerMinute" : "kind.price.perMinute",
      {
        cost: shown(perMinute > 0 ? perMinute : avgCost),
      },
    );
    costCredits = perMinute > 0 ? perMinute : avgCost;

    popoverContent = (
      <Div className="space-y-4">
        <Div className="space-y-1.5">
          <Span className="font-semibold text-sm block">{model.name}</Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.sttHeader")}
          </Span>
        </Div>
        <Div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <Span className="text-xs font-medium text-muted-foreground">
            {t("creditDisplay.media.sttPricing")}
          </Span>
          <Span className="text-sm font-bold">
            {t("creditDisplay.badge.ratePerSec", {
              rate: formatNumber(
                Math.round(costPerSecWithMarkup * 10000) / 10000,
              ),
            })}
          </Span>
        </Div>
        <Div className="space-y-2.5">
          <Span className="text-xs font-medium text-muted-foreground block">
            {t("creditDisplay.tokenBased.examplesLabel")}
          </Span>
          <Div className="space-y-2">
            {sttScenarios.map((scenario, idx) => {
              const cost = calculateSttCreditCost(sttRoute, scenario.seconds);
              return (
                <Div
                  key={idx}
                  className="flex items-start justify-between text-xs p-2 rounded-md hover:bg-muted/30 transition-colors"
                >
                  <Div className="flex-1 space-y-0.5">
                    <Span className="font-medium">{t(scenario.name)}</Span>
                    <Span className="text-muted-foreground block text-xs leading-tight">
                      {t("creditDisplay.badge.seconds", {
                        count: formatNumber(scenario.seconds),
                      })}
                    </Span>
                  </Div>
                  <Span className="font-mono font-semibold text-sm">
                    {cost === 0
                      ? t("creditDisplay.badge.lessThanMin")
                      : formatNumber(cost)}
                  </Span>
                </Div>
              );
            })}
          </Div>
        </Div>
        <Div className="pt-3 border-t space-y-2">
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {t("creditDisplay.media.sttDescription")}
          </Span>
          {variablePrice && (
            <Span className="text-xs text-muted-foreground block leading-relaxed">
              {t("creditDisplay.media.sttVariablePrice")}
            </Span>
          )}
          <Span className="text-xs text-muted-foreground block">
            {creditValueLine}
          </Span>
        </Div>
      </Div>
    );
  } else if (typeof model.creditCost === "function") {
    const reference = CHAT_MESSAGE_PRICE_REFERENCE;
    const { credits, inputTokens, outputTokens } = chatPrice
      ? estimateChatCredits(model, chatPrice)
      : {
          credits: estimateTurnCredits(
            model,
            reference.inputTokens,
            reference.outputTokens,
          ),
          inputTokens: reference.inputTokens,
          outputTokens:
            reference.outputTokens + getEstimatedImageOutputTokens(model),
        };
    costCredits = credits;
    const rates = activeTokenRates(model, inputTokens);
    const rate = (usd: number): string =>
      formatCreditEstimate(listedTokenRateToCredits(usd, model), locale);
    costText = formatChatPriceLabel(
      costCredits,
      chatPrice?.turns.length ? "chat" : "short",
      locale,
      rounded ? formatCreditColumn : undefined,
    );
    perMessage = true;

    popoverContent = (
      <Div className="space-y-2">
        <Span className="font-semibold text-sm block">{model.name}</Span>
        <Span className="text-xs text-muted-foreground block">
          {t(
            chatPrice
              ? "creditDisplay.tokenBased.chatBasis"
              : "creditDisplay.tokenBased.estimateBasis",
            {
              input: formatNumber(inputTokens),
              output: formatNumber(outputTokens),
            },
          )}
        </Span>
        {rates.inputTokenCost !== undefined &&
          rates.outputTokenCost !== undefined && (
            <Span className="text-xs text-muted-foreground block">
              {t("creditDisplay.tokenBased.listedRates", {
                tokens: formatNumber(1_000_000),
                input: rate(rates.inputTokenCost),
                output: rate(rates.outputTokenCost),
              })}
            </Span>
          )}
        <Span className="text-xs text-muted-foreground block">
          {t("creditDisplay.tokenBased.explanation")}
        </Span>
        <Span className="text-xs text-muted-foreground block">
          {creditValueLine}
        </Span>
      </Div>
    );
  } else {
    // Fixed-cost or free chat model
    const creditCostRaw = getModelPrice(model);
    const isTrulyFree = creditCostRaw === 0;

    if (isTrulyFree) {
      costText = t("selector.free");
    } else {
      costText = formatChatPriceLabel(
        creditCostRaw,
        "fixed",
        locale,
        rounded ? formatCreditColumn : undefined,
      );
      costCredits = creditCostRaw;
      perMessage = true;
    }

    const modelName = model.name;

    popoverContent = (
      <Div className="space-y-4">
        {/* Header */}
        <Div className="space-y-1.5">
          <Span className="font-semibold text-sm block">
            {t("creditDisplay.fixed.title", { model: modelName })}
          </Span>
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {isTrulyFree
              ? t("creditDisplay.fixed.freeDescription")
              : t("creditDisplay.fixed.fixedDescription")}
          </Span>
        </Div>

        {/* Cost highlight */}
        {!isTrulyFree && (
          <Div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <Span className="text-xs font-medium text-muted-foreground">
              {t("creditDisplay.fixed.costPerMessage")}
            </Span>
            <Span className="text-sm font-bold">{costText}</Span>
          </Div>
        )}

        {/* Explanation */}
        <Div className="space-y-2">
          <Span className="text-xs text-muted-foreground block leading-relaxed">
            {isTrulyFree ? (
              <>
                {t("creditDisplay.fixed.freeExplanation")}{" "}
                <Strong>{t("creditDisplay.fixed.freeHighlight")}</Strong>
              </>
            ) : (
              <>
                <Strong>{t("creditDisplay.fixed.simpleLabel")}</Strong>
                {t("creditDisplay.fixed.simpleExplanation")}
              </>
            )}
          </Span>
        </Div>

        {/* Footer */}
        <Div className="pt-3 border-t">
          <Span className="text-xs text-muted-foreground block">
            {creditValueLine}
          </Span>
        </Div>
      </Div>
    );
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  if (numberOnly && subscription === null && costCredits > 0) {
    costText = shown(costCredits);
  }

  if (compareChatPrices && model && subscription === null) {
    costText = formatCreditEstimate(costCredits, locale, 2);
  }

  if (perAnswer && perMessage) {
    costText = formatAnswerPriceLabel(costCredits, locale);
  }

  // Human scale next to the credit price: "≈ $0.04" in the checkout currency
  const moneyText =
    showMoney && !perMessage && subscription === null
      ? formatCreditsAsMoney(costCredits, priceLocale)
      : null;
  const moneySuffix = moneyText ? (
    <Span className={cn("ml-1 font-normal opacity-70", moneyClassName)}>
      {moneyText}
    </Span>
  ) : null;
  const freeAnswers =
    perMessage && average !== undefined
      ? averageUses(FREE_CREDIT_SIGNED_IN_TOTAL, average)
      : 0;

  const baseContent =
    variant === "badge" ? (
      <Badge variant={badgeVariant} className={className}>
        {costText}
        {moneySuffix}
      </Badge>
    ) : (
      <Span className={className}>
        {costText}
        {moneySuffix}
      </Span>
    );

  if (!interactive) {
    return baseContent;
  }

  return (
    <Div
      className="inline-flex items-center"
      onClick={(e) => e.stopPropagation()}
    >
      <Popover hint openDelay={500} closeDelay={150}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto min-h-0 p-0 hover:bg-transparent cursor-help leading-none"
            onClick={(e) => e.stopPropagation()}
          >
            {baseContent}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-80 overflow-y-auto max-h-[var(--radix-popper-available-height)]"
          align="start"
          side="bottom"
          sideOffset={8}
          avoidCollisions
          collisionPadding={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          {popoverContent}
          <MediaRefusalWarning
            quote={model ? mediaRefusalQuote(model) : undefined}
            locale={locale}
            className="mt-2"
          />
          {freeAnswers > 0 && (
            <Span className="mt-1 block text-xs text-muted-foreground">
              {t("creditDisplay.freePlanAnswers", {
                count: formatNumber(freeAnswers),
                credits: formatNumber(FREE_CREDIT_SIGNED_IN_TOTAL),
              })}
            </Span>
          )}
        </PopoverContent>
      </Popover>
    </Div>
  );
}

/** The dot moves to the next line together with the estimate. */
const ESTIMATE_SEPARATOR = " \u00B7\u00A0";

/**
 * What an answer costs, right behind a model name and in its line:
 * "Kimi K3 · ~5 credits per answer". Plain text, so that it fits into the
 * button of a picker row and wraps between words with the name.
 */
export function AnswerEstimate({
  id,
  ...props
}: Pick<ModelCreditDisplayProps, "modelId" | "locale"> & {
  user: JwtPayloadType;
  /** Of the estimate alone, for `aria-describedby`. */
  id?: string;
}): JSX.Element {
  return (
    <>
      {ESTIMATE_SEPARATOR}
      <Span id={id}>
        <ViewerModelCreditDisplay
          {...props}
          variant="text"
          perAnswer
          interactive={false}
        />
      </Span>
    </>
  );
}

/**
 * ModelCreditDisplay for a known viewer, by model id. The metered owner sees
 * the price of the route their own turn runs on (getOwnerChatPriceRoute), so
 * a model served by their Claude Code or Codex login shows the subscription,
 * not a paid sibling route's credits. Every other viewer gets exactly the
 * plain ModelCreditDisplay. Needs an AgentAvailabilityProvider above it.
 */
export function ViewerModelCreditDisplay({
  user,
  ...props
}: Omit<ModelCreditDisplayProps, "modelOption" | "viewerIsOwner"> & {
  user: JwtPayloadType;
}): JSX.Element {
  const availability = useProviderAvailability();
  return (
    <ModelCreditDisplay
      {...props}
      modelOption={getOwnerChatPriceRoute(props.modelId, user, availability)}
      viewerIsOwner={isOwnerViewer(user)}
    />
  );
}
