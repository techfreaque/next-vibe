/** The price box of a model, for somebody who never heard of tokens. */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import type { JSX, ReactNode } from "react";

import {
  formatAnswerCredits,
  formatExactPrice,
  formatPriceEstimate,
} from "../../pricing/price-label";
import { type PriceDetailsT, scopedTranslation } from "./i18n";
import type { PriceFigures } from "./price-figures";

function noteOf(
  figures: PriceFigures,
  t: PriceDetailsT,
  locale: CountryLanguage,
): string {
  if (figures.unit !== "answer") {
    return t(`note.${figures.unit}`);
  }
  if (figures.fixed) {
    return t("note.fixed");
  }
  return figures.cachedSaving === null
    ? t("note.answer")
    : t("note.answerCached", {
        percent: new Intl.NumberFormat(toIntlLocale(locale), {
          style: "percent",
        }).format(figures.cachedSaving),
      });
}

function Row({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <Div className="flex items-baseline justify-between gap-4">
      <Span>{label}</Span>
      <Span className="shrink-0 tabular-nums">{value}</Span>
    </Div>
  );
}

export function PriceDetails({
  name,
  figures,
  state,
  varies = false,
  locale,
  footer,
}: {
  name: string | undefined;
  /** Null without a price to show: `state` says why. */
  figures: PriceFigures | null;
  state: "priced" | "free" | "unknown";
  /** The provider reports the final price. */
  varies?: boolean;
  locale: CountryLanguage;
  footer?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const amount = (credits: number): string =>
    figures?.unit === "answer"
      ? formatAnswerCredits(credits, locale)
      : formatExactPrice(credits, locale);
  return (
    <Div className="flex flex-col gap-3 text-left text-sm font-normal whitespace-normal">
      <Div>
        {name && <Span className="block font-semibold">{name}</Span>}
        {figures && (
          <Span className="block text-xs text-muted-foreground">
            {t(`unit.${figures.unit}`)}
          </Span>
        )}
      </Div>
      {figures && state === "priced" ? (
        <>
          <Div className="flex flex-col gap-1.5">
            {figures.examples.map(({ key, credits, count, size }) => (
              <Row
                key={`${key}${count ?? ""}${size ?? ""}`}
                label={[
                  t(`example.${key}`, { count: count ?? 0 }),
                  ...(size ? [size] : []),
                ].join(", ")}
                value={amount(credits)}
              />
            ))}
          </Div>
          <Span className="text-xs leading-relaxed text-muted-foreground">
            {noteOf(figures, t, locale)}
            {varies && ` ${t("note.soundVaries")}`}
          </Span>
        </>
      ) : (
        <Span className="text-xs leading-relaxed text-muted-foreground">
          {t(state === "free" ? "note.free" : "note.unknown")}
        </Span>
      )}
      <Div className="flex flex-col gap-1 border-t pt-3 text-xs text-muted-foreground empty:hidden">
        {figures && figures.rates.length > 0 && (
          <>
            {figures.unit === "answer" && (
              <Span className="block pb-0.5">{t("rates.title")}</Span>
            )}
            {figures.rates.map(({ key, credits }) => (
              <Row
                key={key}
                label={t(`rates.${key}`)}
                value={
                  figures.unit === "answer"
                    ? formatPriceEstimate(credits, locale)
                    : formatExactPrice(credits, locale)
                }
              />
            ))}
          </>
        )}
        {footer}
      </Div>
    </Div>
  );
}
