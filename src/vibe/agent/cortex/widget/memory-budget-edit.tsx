"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Layers } from "next-vibe/ui/components/icons/Layers";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import type { ChatModelOption } from "../../ai-stream/models";
import { TokenSlider } from "../../chat/settings/token-slider";
import { calculateCreditCost } from "../../models/models";
import { scopedTranslation } from "../i18n";
import {
  DEFAULT_MEMORY_LIMIT,
  describeMemoryBudget,
  getMemoryBudget,
  MEMORY_LIMIT_MIN,
} from "../memory-budget";

const STEP = 500;

/** How much saved memory goes into each answer, under the memory switch. */
export function MemoryBudgetEdit({
  value,
  onChange,
  memoryOn,
  model,
  conversationLength,
  locale,
}: {
  /** Stored choice, null = default. */
  value: number | null;
  onChange: (value: number | null) => void;
  memoryOn: boolean;
  /** The model that answers with this favorite. */
  model: ChatModelOption;
  conversationLength: number;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { chosenTokens, maxTokens, usedTokens } = getMemoryBudget({
    memoryLimit: value,
    conversationLength,
    model,
  });
  const { notes, fullWords } = describeMemoryBudget(usedTokens);
  const whole = new Intl.NumberFormat(toIntlLocale(locale));
  const format = (count: number): string => whole.format(count);
  const credits =
    calculateCreditCost(model, usedTokens, 0) -
    calculateCreditCost(model, 0, 0);

  const sentences = memoryOn
    ? [
        fullWords > 0
          ? t("memoryBudget.full", { words: format(fullWords) })
          : t("memoryBudget.start", { notes: format(notes) }),
        credits > 0
          ? t("memoryBudget.cost", {
              credits: new Intl.NumberFormat(toIntlLocale(locale), {
                maximumSignificantDigits: 2,
              }).format(credits),
            })
          : t("memoryBudget.free"),
      ]
    : [t("memoryBudget.off")];

  return (
    <TokenSlider
      embedded
      disabled={!memoryOn}
      icon={<Layers className="h-4 w-4 shrink-0 text-muted-foreground" />}
      title={t("memoryBudget.title")}
      info={{
        title: t("memoryBudget.infoTitle"),
        lines: [
          t("memoryBudget.infoBody"),
          t("memoryBudget.infoMax", { max: format(maxTokens) }),
        ],
      }}
      description={
        <Div className="flex flex-col gap-2">
          {memoryOn && usedTokens < chosenTokens && (
            <Span className="text-foreground">
              {t("memoryBudget.limited", {
                used: format(usedTokens),
                chosen: format(chosenTokens),
              })}
            </Span>
          )}
          <Span>{sentences.join(" ")}</Span>
        </Div>
      }
      value={usedTokens}
      min={MEMORY_LIMIT_MIN}
      // No room beyond the minimum: the slider still needs a length.
      max={Math.max(maxTokens, MEMORY_LIMIT_MIN + STEP)}
      maxLabel={t("memoryBudget.max")}
      step={STEP}
      isDefault={value === null || value === DEFAULT_MEMORY_LIMIT}
      resetValue={DEFAULT_MEMORY_LIMIT}
      format={format}
      onChange={(next) =>
        onChange(
          next === null || next === DEFAULT_MEMORY_LIMIT
            ? null
            : Math.max(MEMORY_LIMIT_MIN, Math.min(next, maxTokens)),
        )
      }
      locale={locale}
    />
  );
}
