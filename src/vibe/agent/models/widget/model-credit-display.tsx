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
import { useCreditSalesOn } from "next-vibe/core/installation-modules/client-modules";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Badge } from "next-vibe/ui/components/badge";
import { Div } from "next-vibe/ui/components/div";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { createContext, type JSX, type ReactNode, useContext } from "react";

import { usePriceLocale } from "@/products/account-currency";
import {
  formatCreditPrice,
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
} from "../../availability/env-availability-store";
import { imageGenModelOptions } from "../../media/image-generation/models";
import { musicGenModelOptions } from "../../media/music-generation/models";
import {
  hasVariableSttPrice,
  sttModelOptions,
} from "../../media/speech-to-text/models";
import { ttsModelOptions } from "../../media/text-to-speech/models";
import { videoGenModelOptions } from "../../media/video-generation/models";
import type { AnyModelOptionWithVision } from "../all-models";
import { scopedTranslation } from "../i18n";
import {
  type AnyModelId,
  type AnyModelOption,
  calculateSttCreditCost,
  getModelPrice,
  getModelPriceBasis,
  isOwnerViewer,
  ownerSubscriptionName,
} from "../models";
import {
  type ChatPriceBasis,
  estimateChatCredits,
} from "../pricing/chat-price";
import { mediaRefusalQuote } from "../pricing/media-refusal";
import {
  formatAnswerCredits,
  formatAnswerPriceLabel,
  formatChatPriceLabel,
} from "../pricing/price-label";
import { MediaRefusalWarning } from "./media-refusal-warning";
import { scopedTranslation as detailsTranslation } from "./price-details/i18n";
import { PriceDetails } from "./price-details/price-details";
import { priceFigures } from "./price-details/price-figures";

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
  /** Beside a model name, for choosing a model: what an answer usually costs. */
  perAnswer?: boolean;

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
  return (
    <Span className="block text-xs leading-snug text-muted-foreground">
      {chatPrice?.turns.length
        ? t("creditDisplay.tokenBased.comparisonInChat")
        : t("creditDisplay.tokenBased.comparison")}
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
  showMoney = true,
  moneyClassName,
  viewerIsOwner = false,
  perAnswer = false,
  numberOnly = false,
}: ModelCreditDisplayProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const currentChatPrice = useContext(ChatPriceContext);
  const chatPrice =
    perAnswer && !currentChatPrice?.turns.length ? undefined : currentChatPrice;
  const priceLocale = usePriceLocale(locale);
  const numberFormatter = creditNumberFormat(locale);
  const formatNumber = (value: number): string => numberFormatter.format(value);
  const shown = (value: number): string => formatCreditPrice(value, locale);
  const model = usePricedModel(modelId, modelOption);
  const sellsCredits = useCreditSalesOn();
  const subscription =
    viewerIsOwner && model ? ownerSubscriptionName(model) : null;
  const inChat = chatPrice?.turns.length ? chatPrice : undefined;

  let costText: string;
  /** Credits charged per unit shown in costText - drives the money hint */
  let costCredits = 0;
  /** The primary price is for a chat answer. */
  let perMessage = false;

  if (subscription !== null) {
    costText = t("creditDisplay.subscription.badge");
  } else if (!model) {
    costText = detailsTranslation.scopedT(locale).t("unknown");
  } else if (model.creditCostPerImage) {
    costCredits = getModelPrice(model);
    costText = t("creditDisplay.badge.perImg", { cost: shown(costCredits) });
  } else if (model.creditCostPerClip !== undefined) {
    costCredits = getModelPrice(model);
    costText = t("creditDisplay.badge.perClip", { cost: shown(costCredits) });
  } else if (
    model.creditCostPerSecond !== undefined &&
    model.defaultDurationSeconds !== undefined
  ) {
    costCredits = getModelPrice(model);
    // Name the clip length: a 4 s and a 10 s default clip are not comparable
    // as bare "per clip" prices.
    costText = t("kind.price.perVideoSeconds", {
      cost: shown(costCredits),
      seconds: formatNumber(model.defaultDurationSeconds),
    });
  } else if (model.creditCostPerCharacter !== undefined) {
    // Voices compare per 1,000 characters, the rate every TTS vendor publishes.
    const basis = getModelPriceBasis(model);
    costCredits =
      basis.unit === "characters"
        ? basis.per1kCharacters
        : getModelPrice(model);
    costText = t("kind.price.per1kChars", { cost: shown(costCredits) });
  } else if (model.creditCostPerSecond !== undefined) {
    // Transcription compares per minute of audio, not per guessed message.
    const perMinute = calculateSttCreditCost(
      {
        apiProvider: model.apiProvider,
        creditCostPerSecond: model.creditCostPerSecond,
        minimumCreditsPerRequest:
          "minimumCreditsPerRequest" in model
            ? model.minimumCreditsPerRequest
            : undefined,
      },
      60,
    );
    costCredits = perMinute > 0 ? perMinute : getModelPrice(model);
    costText = t(
      hasVariableSttPrice(model.id, model.apiProvider)
        ? "kind.price.approxPerMinute"
        : "kind.price.perMinute",
      { cost: shown(costCredits) },
    );
  } else if (typeof model.creditCost === "function") {
    costCredits = estimateChatCredits(
      model,
      inChat ?? { turns: [], promptTokens: undefined },
    ).credits;
    costText = formatChatPriceLabel(
      costCredits,
      inChat ? "chat" : "short",
      locale,
    );
    perMessage = true;
  } else {
    costCredits = getModelPrice(model);
    perMessage = costCredits > 0;
    costText = perMessage
      ? formatChatPriceLabel(costCredits, "fixed", locale)
      : t("selector.free");
  }

  if (numberOnly && subscription === null && costCredits > 0) {
    costText = perMessage
      ? formatAnswerCredits(costCredits, locale)
      : shown(costCredits);
  }

  if (perAnswer && perMessage) {
    costText = formatAnswerPriceLabel(costCredits, locale);
  }

  // Human scale next to the credit price: "≈ $0.04" in the checkout currency
  const moneyText =
    showMoney && sellsCredits && !perMessage && subscription === null
      ? formatCreditsAsMoney(costCredits, priceLocale)
      : null;
  const moneySuffix = moneyText ? (
    <Span className={cn("ml-1 font-normal opacity-70", moneyClassName)}>
      {moneyText}
    </Span>
  ) : null;

  return (
    <ModelPriceHint
      modelId={modelId}
      modelOption={modelOption}
      viewerIsOwner={viewerIsOwner}
      locale={locale}
      nextInChat={inChat && perMessage ? costCredits : undefined}
    >
      {variant === "badge" ? (
        <Badge variant={badgeVariant} className={className}>
          {costText}
          {moneySuffix}
        </Badge>
      ) : (
        <Span className={className}>
          {costText}
          {moneySuffix}
        </Span>
      )}
    </ModelPriceHint>
  );
}

/** The model a price belongs to, on the route that price is for. */
function usePricedModel(
  modelId: string,
  modelOption: AnyModelOptionWithVision | undefined,
): AnyModelOption | AnyModelOptionWithVision | undefined {
  const chatRoute = useContext(ChatPriceRoute);
  const availability = useKnownProviderAvailability();
  return (
    chatRoute?.(modelId) ??
    modelOption ??
    (availability ? getListedChatRoute(modelId, availability) : undefined) ??
    findModel(modelId)
  );
}

/**
 * The price box of a model around any text that names one of its prices. Also
 * works inside a card, a button or a link: opening it chooses nothing.
 */
export function ModelPriceHint({
  modelId,
  modelOption,
  viewerIsOwner = false,
  locale,
  nextInChat,
  children,
}: Pick<
  ModelCreditDisplayProps,
  "modelId" | "modelOption" | "viewerIsOwner" | "locale"
> & {
  /** Expected price of the next message of the open chat. */
  nextInChat?: number;
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const model = usePricedModel(modelId, modelOption);
  const sellsCredits = useCreditSalesOn();
  const subscription =
    viewerIsOwner && model ? ownerSubscriptionName(model) : null;
  const figures = model ? priceFigures(model, nextInChat) : null;
  return (
    <Span
      role="none"
      onClick={(event) => {
        // The box may sit in a button or a link, and its own clicks bubble
        // through the portal as well.
        event.preventDefault?.();
        event.stopPropagation?.();
      }}
    >
      <Popover hint openDelay={250} closeDelay={150}>
        <PopoverTrigger asChild>
          <Span className="relative inline-block max-w-full cursor-help rounded-sm outline-none before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring">
            {children}
          </Span>
        </PopoverTrigger>
        <PopoverContent
          className="max-h-[var(--radix-popper-available-height)] w-80 overflow-y-auto"
          align="start"
          side="top"
          sideOffset={8}
          avoidCollisions
          collisionPadding={8}
        >
          {subscription === null ? (
            <PriceDetails
              name={model?.name}
              figures={figures}
              state={figures ? "priced" : model ? "free" : "unknown"}
              varies={
                model !== undefined &&
                hasVariableSttPrice(model.id, model.apiProvider)
              }
              locale={locale}
              footer={
                figures &&
                sellsCredits && (
                  <Span className="block">
                    {t("creditDisplay.creditValue", {
                      value: formatCreditUnitPrice(locale),
                    })}
                  </Span>
                )
              }
            />
          ) : (
            <Div className="space-y-2 text-left whitespace-normal">
              <Span className="block text-sm font-semibold">
                {t("creditDisplay.subscription.header", { subscription })}
              </Span>
              <Span className="block text-xs leading-relaxed text-muted-foreground">
                {t("creditDisplay.subscription.explanation")}
              </Span>
            </Div>
          )}
          <MediaRefusalWarning
            quote={model ? mediaRefusalQuote(model) : undefined}
            locale={locale}
            className="mt-2"
          />
        </PopoverContent>
      </Popover>
    </Span>
  );
}

const ESTIMATE_SEPARATOR = "\u00B7\u00A0";

/**
 * What an answer costs, right behind a model name and in its line:
 * "Kimi K3 · ~5 credits per answer". Plain text, so that it fits into the
 * button of a picker row. The dot and the estimate move to the next line as one
 * piece; only a line too short for them breaks them.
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
      {" "}
      <Span className="inline-block max-w-full">
        {ESTIMATE_SEPARATOR}
        <Span id={id}>
          <ViewerModelCreditDisplay {...props} variant="text" perAnswer />
        </Span>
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
