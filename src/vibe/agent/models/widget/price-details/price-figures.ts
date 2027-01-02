/**
 * What the price box of a model says, as figures: everyday examples, what
 * makes it dearer or cheaper, and the exact rates. A kind of model only gets
 * the lines that apply to it.
 */

import {
  calculateSttCreditCost,
  calculateTtsCreditCost,
  type CreditCostInput,
  getModelPrice,
  listedTokenRateToCredits,
} from "../../models";
import {
  ANSWER_TOKENS,
  answerPrice,
  hasFixedAnswerPrice,
  type PageAnswers,
} from "../../pricing/answer-price";
import { tokenPrices } from "../../pricing/token-prices";

/** Speech at a calm pace: 150 words a minute. */
const SPEECH_CHARACTERS_PER_MINUTE = 900;
const SHORT_MESSAGE_CHARACTERS = 200;
const VIDEO_SECONDS = [5, 10] as const;
/** A box lists no more sizes than this, the cheapest first. */
const MAX_SIZES = 3;
const MINUTE = 60;

export type PriceUnit =
  | "answer"
  | "picture"
  | "clip"
  | "video"
  | "voice"
  | "sound";

export type PriceExampleKey =
  | "chat"
  | "short"
  | "long"
  | "tools"
  | "fixed"
  | "fixedTools"
  | "picture"
  | "pictures"
  | "clip"
  | "clips"
  | "seconds"
  | "message"
  | "minuteSpeech"
  | "minuteSound"
  | "minutesSound";

export interface PriceExample {
  key: PriceExampleKey;
  credits: number;
  /** Length of a video. */
  count?: number;
  /** Size of the picture or video, where the price depends on it. */
  size?: string;
}

export type PriceRateKey =
  | "reads"
  | "cached"
  | "stores"
  | "writes"
  | "draws"
  | "characters";

export interface PriceFigures {
  unit: PriceUnit;
  examples: readonly PriceExample[];
  /** How much less read text costs when it is read again, 0 to 1. */
  cachedSaving: number | null;
  fixed: boolean;
  /** Credits per million tokens; for a voice per 1,000 characters. */
  rates: readonly { key: PriceRateKey; credits: number }[];
}

function tokenFigures(
  model: CreditCostInput & { id?: string },
  measured: PageAnswers,
  nextInChat: number | undefined,
): PriceFigures {
  const { read, again, store, write } = tokenPrices(
    model,
    measured,
    ANSWER_TOKENS.usual.inputTokens,
  );
  const cheaperAgain = again !== undefined && again < read;
  return {
    unit: "answer",
    examples: [
      ...(nextInChat === undefined
        ? []
        : [{ key: "chat" as const, credits: nextInChat }]),
      { key: "short", credits: answerPrice(model, measured, "short") },
      { key: "long", credits: answerPrice(model, measured, "long") },
      { key: "tools", credits: answerPrice(model, measured, "tools") },
    ],
    cachedSaving: cheaperAgain ? 1 - again / read : null,
    fixed: false,
    rates: [
      { key: "reads", credits: read },
      ...(cheaperAgain ? [{ key: "cached" as const, credits: again }] : []),
      // Only where storing costs more than reading it once.
      ...(store !== undefined && store > read
        ? [{ key: "stores" as const, credits: store }]
        : []),
      { key: "writes", credits: write },
      ...(model.imageOutputTokenCost
        ? [
            {
              key: "draws" as const,
              credits: listedTokenRateToCredits(
                model.imageOutputTokenCost,
                model,
              ),
            },
          ]
        : []),
    ],
  };
}

function plain(
  unit: PriceUnit,
  examples: readonly PriceExample[],
  rates: PriceFigures["rates"] = [],
): PriceFigures {
  return { unit, examples, cachedSaving: null, fixed: false, rates };
}

type PricedModel = CreditCostInput & {
  id?: string;
  minimumCreditsPerRequest?: number;
  pricingByResolution?: Partial<Record<string, number>>;
};

/** Sizes with a price of their own; empty where every size costs the same. */
function pricedSizes(model: PricedModel): { size: string; rate: number }[] {
  const sizes = Object.entries(model.pricingByResolution ?? {})
    .flatMap(([size, rate]) => (rate === undefined ? [] : [{ size, rate }]))
    .toSorted((a, b) => a.rate - b.rate);
  return new Set(sizes.map(({ rate }) => rate)).size > 1
    ? sizes.slice(0, MAX_SIZES)
    : [];
}

/** Null for a model that costs nothing. */
export function priceFigures(
  model: PricedModel,
  measured: PageAnswers,
  /** Expected price of the next message of the open chat. */
  nextInChat?: number,
): PriceFigures | null {
  const price = getModelPrice(model);
  if (price === 0) {
    return null;
  }
  const sizes = pricedSizes(model);
  if (model.creditCostPerImage && sizes.length > 0) {
    return plain(
      "picture",
      sizes.map(({ size, rate }) => ({
        key: "picture",
        size,
        credits: getModelPrice({ ...model, creditCostPerImage: rate }),
      })),
    );
  }
  if (model.creditCostPerImage) {
    return plain("picture", [
      { key: "picture", credits: price },
      { key: "pictures", credits: 10 * price },
    ]);
  }
  if (model.creditCostPerClip !== undefined) {
    return plain("clip", [
      { key: "clip", credits: price },
      { key: "clips", credits: 5 * price },
    ]);
  }
  const perSecond = model.creditCostPerSecond;
  if (perSecond !== undefined && model.defaultDurationSeconds !== undefined) {
    const [seconds] = VIDEO_SECONDS;
    if (sizes.length > 0) {
      return plain(
        "video",
        sizes.map(({ size, rate }) => ({
          key: "seconds",
          count: seconds,
          size,
          credits: getModelPrice({
            ...model,
            creditCostPerSecond: rate,
            defaultDurationSeconds: seconds,
          }),
        })),
      );
    }
    return plain(
      "video",
      VIDEO_SECONDS.map((count) => ({
        key: "seconds",
        count,
        credits: getModelPrice({ ...model, defaultDurationSeconds: count }),
      })),
    );
  }
  const perCharacter = model.creditCostPerCharacter;
  if (perCharacter !== undefined) {
    const voice = {
      apiProvider: model.apiProvider,
      creditCostPerCharacter: perCharacter,
    };
    return plain(
      "voice",
      [
        {
          key: "message",
          credits: calculateTtsCreditCost(voice, SHORT_MESSAGE_CHARACTERS),
        },
        {
          key: "minuteSpeech",
          credits: calculateTtsCreditCost(voice, SPEECH_CHARACTERS_PER_MINUTE),
        },
      ],
      [{ key: "characters", credits: calculateTtsCreditCost(voice, 1000) }],
    );
  }
  if (perSecond !== undefined) {
    const sound = {
      apiProvider: model.apiProvider,
      creditCostPerSecond: perSecond,
      minimumCreditsPerRequest: model.minimumCreditsPerRequest,
    };
    return plain("sound", [
      { key: "minuteSound", credits: calculateSttCreditCost(sound, MINUTE) },
      {
        key: "minutesSound",
        credits: calculateSttCreditCost(sound, 10 * MINUTE),
      },
    ]);
  }
  if (hasFixedAnswerPrice(model)) {
    return {
      ...plain("answer", [
        { key: "fixed", credits: price },
        { key: "fixedTools", credits: answerPrice(model, measured, "tools") },
      ]),
      fixed: true,
    };
  }
  return tokenFigures(model, measured, nextInChat);
}
