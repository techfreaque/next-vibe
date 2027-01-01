import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { GITHUB_REPO_URL } from "@/env/constants";

import { scopedTranslation } from "../i18n";
import { prices } from "../offer";
import { site } from "../site";
import { EnquiryButton } from "./enquiry-draft";
import { Headline } from "./section";

export const BUTTON =
  "h-auto min-h-14 w-full px-7 text-lg font-semibold sm:w-auto";

export function formatPrice(locale: CountryLanguage, amount: number): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: prices.currency,
    // 190 € stays short, 9,50 € keeps its cents.
    trailingZeroDisplay: "stripIfInteger",
  }).format(amount);
}

function Offer({
  locale,
  name,
  text,
  monthly,
  setup,
  action,
  first = false,
}: {
  locale: CountryLanguage;
  name: string;
  text: string;
  monthly: number;
  setup: number;
  action: ReactNode;
  /** The one most people take. */
  first?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      className={cn(
        "flex flex-col rounded-3xl p-7 sm:p-9",
        first ? "bg-[var(--site-ground)] text-white" : "bg-muted",
      )}
    >
      <Headline size="small">{name}</Headline>
      <P className="mt-6 flex flex-wrap items-baseline gap-x-3">
        <Span className="text-6xl font-bold tracking-tight tabular-nums xl:text-7xl [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
          {formatPrice(locale, monthly)}
        </Span>
        <Span className="text-lg">
          {t(monthly > 0 ? "prices.perMonthNet" : "prices.perMonth")}
        </Span>
      </P>
      <P className="mt-6 text-lg leading-relaxed text-pretty">{text}</P>
      <Div className="mt-8 mb-8 text-base">
        {(
          [
            ["prices.setup", setup],
            ["prices.firstYear", setup + 12 * monthly],
          ] as const
        ).map(([label, amount]) => (
          <Div
            key={label}
            className={cn(
              "flex justify-between gap-4 border-t py-3",
              first ? "border-[var(--site-ground-line)]" : "border-border",
            )}
          >
            <Span>{t(label)}</Span>
            <Span className="shrink-0 font-semibold tabular-nums">
              {formatPrice(locale, amount)}
            </Span>
          </Div>
        ))}
      </Div>
      <Div className="mt-auto">{action}</Div>
    </Div>
  );
}

/** The three ways to get it, from the one place that holds the prices. */
export function PriceList({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="grid gap-5 lg:grid-cols-3 xl:gap-7">
      <Offer
        locale={locale}
        first
        name={t("prices.cloud.name")}
        text={t("prices.cloud.text", site)}
        monthly={prices.ourServerMonthly}
        setup={prices.setup}
        action={
          <EnquiryButton
            sentence={t("prices.cloud.enquiry", site)}
            className={cn(
              BUTTON,
              "bg-white text-[#191b1c] hover:bg-white/90 sm:w-full",
            )}
          >
            {t("prices.cloud.cta")}
          </EnquiryButton>
        }
      />
      <Offer
        locale={locale}
        name={t("prices.server.name")}
        text={t("prices.server.text")}
        monthly={prices.yourServerMonthly}
        setup={prices.setup}
        action={
          <EnquiryButton
            sentence={t("prices.server.enquiry", site)}
            className={cn(BUTTON, "bg-card sm:w-full")}
          >
            {t("prices.server.cta")}
          </EnquiryButton>
        }
      />
      <Offer
        locale={locale}
        name={t("prices.self.name")}
        text={t("prices.self.text", site)}
        monthly={0}
        setup={0}
        action={
          <Button
            asChild
            variant="outline"
            className={cn(BUTTON, "bg-card sm:w-full")}
          >
            <ExternalLink href={GITHUB_REPO_URL}>
              {t("prices.self.cta")}
            </ExternalLink>
          </Button>
        }
      />
    </Div>
  );
}
