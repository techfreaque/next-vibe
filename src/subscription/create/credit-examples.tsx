"use client";

/**
 * "What your credits buy": the picked plan's monthly credits turned into
 * answers for the models people use most, counted with what an answer costs
 * members on average. A model without enough real answers is left out, and
 * without averages the box is not there: one short message as the measure
 * promised several times as many answers as people get.
 */

import { DEFAULT_CHAT_MODEL_ID } from "next-vibe/agent/ai-stream/constants";
import { chatModelOptionsIndex } from "next-vibe/agent/ai-stream/models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, useContext } from "react";

import {
  ANSWER_MODEL_IDS,
  type AnswerAverages,
  averageUses,
} from "@/credits/answer-averages";
import { AnswerAveragesContext } from "@/credits/answer-averages-context";

import { scopedTranslation } from "../i18n";

/** The default model first, then the most used ones; four are enough. */
const EXAMPLE_MODEL_IDS = [
  ...new Set([DEFAULT_CHAT_MODEL_ID, ...ANSWER_MODEL_IDS]),
];
const EXAMPLE_COUNT = 4;

export interface CreditExample {
  modelId: string;
  name: string;
  creditsPerMessage: number;
  messages: number;
}

/** Answers per month for each measured model at a monthly credit budget. */
export function getCreditExamples(
  monthlyCredits: number,
  averages: AnswerAverages | null,
): CreditExample[] {
  return EXAMPLE_MODEL_IDS.flatMap((modelId) => {
    const model = chatModelOptionsIndex[modelId];
    const creditsPerMessage = averages?.[modelId];
    return model && creditsPerMessage
      ? [
          {
            modelId,
            name: model.name,
            creditsPerMessage,
            messages: averageUses(monthlyCredits, creditsPerMessage),
          },
        ]
      : [];
  }).slice(0, EXAMPLE_COUNT);
}

export function CreditExamples({
  locale,
  monthlyCredits,
  creditsLabel,
}: {
  locale: CountryLanguage;
  monthlyCredits: number;
  creditsLabel: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const examples = getCreditExamples(
    monthlyCredits,
    useContext(AnswerAveragesContext),
  );
  if (examples.length === 0) {
    return null;
  }
  const numbers = new Intl.NumberFormat(toIntlLocale(locale));
  const prices = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: 2,
  });

  return (
    <Div
      data-testid="credit-examples"
      className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:p-5"
    >
      <Div className="flex flex-col gap-0.5">
        <Span className="text-base font-semibold leading-tight">
          {t("tiers.examples.heading", { credits: creditsLabel })}
        </Span>
        <Span className="text-sm text-muted-foreground">
          {t("tiers.examples.subheading")}
        </Span>
      </Div>
      <Div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {examples.map((example) => (
          <Div
            key={example.modelId}
            className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2.5"
          >
            <Div className="flex min-w-0 flex-col">
              <Span className="text-sm font-medium leading-snug">
                {example.name}
              </Span>
              <Span className="text-xs text-muted-foreground">
                {t("tiers.examples.perMessage", {
                  credits: prices.format(example.creditsPerMessage),
                })}
              </Span>
            </Div>
            <Span className="shrink-0 text-right text-sm font-semibold tabular-nums">
              {t("tiers.examples.messages", {
                amount: numbers.format(example.messages),
              })}
            </Span>
          </Div>
        ))}
      </Div>
      <P className="m-0 text-xs text-muted-foreground">
        {t("tiers.examples.note")}
      </P>
    </Div>
  );
}
