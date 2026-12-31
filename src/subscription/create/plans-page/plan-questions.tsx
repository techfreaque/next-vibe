"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { usePriceLocale } from "@/products/account-currency";
import {
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { formatCreditUnitPrice } from "@/products/credit-money";
import { getPricingParams } from "@/products/repository-client";

import { scopedTranslation as subscriptionTranslation } from "../../i18n";
import { scopedTranslation } from "./i18n";

/** Cards are off for this account: the smallest pack crypto pays for. */
export interface CryptoOnly {
  /** null where crypto is off too: nothing can be bought then. */
  pack: { credits: string; price: string } | null;
}

const QUESTIONS = [
  ["faq.unusedQ", "faq.unusedA"],
  ["faq.runOutQ", "faq.runOutA"],
  ["faq.cancelQ", "faq.cancelA"],
  ["faq.addsQ", "faq.addsA"],
  ["faq.chatsQ", "faq.chatsA"],
  ["faq.freeQ", "faq.freeA"],
] as const;
const MORE_QUESTIONS = ["credit", "api", "pay"] as const;

/** Every answer stands open: nothing to tap before paying. */
export function PlanQuestions({
  locale,
  cryptoOnly,
}: {
  locale: CountryLanguage;
  cryptoOnly?: CryptoOnly;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionTranslation.scopedT(locale);
  const priceLocale = usePriceLocale(locale);
  const params = {
    ...getPricingParams(priceLocale),
    unitPrice: formatCreditUnitPrice(priceLocale),
    freeCreditsSignedIn: FREE_CREDIT_SIGNED_IN_TOTAL,
    freeCreditsMax: FREE_CREDIT_MAX_TOTAL,
    ...(cryptoOnly?.pack && {
      packCredits: cryptoOnly.pack.credits,
      packPrice: cryptoOnly.pack.price,
    }),
  };
  const nothingSold = cryptoOnly?.pack === null;
  const entries = [
    ...QUESTIONS.filter(
      ([question]) => !(nothingSold && question === "faq.runOutQ"),
    ).map(([question, answer]) => ({
      question: t(question),
      answer: t(answer, params),
    })),
    ...MORE_QUESTIONS.filter((key) => !(nothingSold && key === "pay")).map(
      (key) => ({
        question: subscriptionT(`tiers.faq.${key}.question`),
        answer:
          cryptoOnly && key === "pay"
            ? t("faq.payCryptoA")
            : subscriptionT(`tiers.faq.${key}.answer`, params),
      }),
    ),
  ];
  return (
    <Div data-testid="pricing-faq" className="mt-20 md:mt-28">
      <H2 className="m-0 border-0 p-0 text-3xl font-semibold tracking-tight md:text-4xl">
        {t("faq.title")}
      </H2>
      <Div className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2 md:gap-y-10">
        {entries.map((entry) => (
          <Div key={entry.question} className="flex flex-col gap-2">
            <Span className="text-lg font-semibold leading-snug">
              {entry.question}
            </Span>
            <P className="m-0 text-base leading-relaxed text-muted-foreground">
              {entry.answer}
            </P>
          </Div>
        ))}
      </Div>
    </Div>
  );
}
