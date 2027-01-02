import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { getCreditUnitPrice } from "@/products/credit-money";
import { chatModelOptionsIndex } from "@/vibe/agent/ai-stream/models";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "@/vibe/agent/models/constants";
import { calculateCreditCost } from "@/vibe/agent/models/models";

import { formatPrice } from "../offer";

/** The sample company: everybody asks the AI a few things on a working day. */
const PEOPLE = 12;
const QUESTIONS = 5;
const WORKING_DAYS = 21;
/** The AI looks something up first, then it answers. */
const TURNS = 2;

/** A small model for quick questions, a large one for hard ones. */
const SMALL = chatModelOptionsIndex["claude-haiku-5.5"];
const LARGE = chatModelOptionsIndex["claude-sonnet-5.6"];

/** Where our net prices and the price of a credit share one currency. */
const PRICED_IN: CountryLanguage = "de-DE";

/** What the texts about the cost of the AI fill in. */
export interface AiMonth {
  [name: string]: string | number;
  people: number;
  questions: number;
  days: number;
  small: string;
  large: string;
  low: string;
  high: string;
}

/** One month of the AI as an example, from the prices of today. */
export function readAiMonth(locale: CountryLanguage): AiMonth {
  const month = (model: typeof SMALL): string => {
    const credits = calculateCreditCost(
      model,
      TURNS * DEFAULT_INPUT_TOKENS,
      TURNS * DEFAULT_OUTPUT_TOKENS,
    );
    const euros =
      PEOPLE *
      QUESTIONS *
      WORKING_DAYS *
      credits *
      getCreditUnitPrice(PRICED_IN).amount;
    // Rounded up: an example must not promise less than it costs.
    return formatPrice(locale, Math.ceil(euros / 10) * 10);
  };
  return {
    people: PEOPLE,
    questions: QUESTIONS,
    days: WORKING_DAYS,
    small: SMALL.name,
    large: LARGE.name,
    low: month(SMALL),
    high: month(LARGE),
  };
}
