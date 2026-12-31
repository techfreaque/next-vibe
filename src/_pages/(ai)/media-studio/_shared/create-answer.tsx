import type { CreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";
import type { StudioModel } from "next-vibe/agent/media/media-studio/studio-types";
import { modelCopy } from "next-vibe/agent/models/public-catalog/model-copy";
import {
  formatMoney,
  formatNumber,
  tierName,
} from "next-vibe/agent/models/public-catalog/model-format";
import { videoCopyParams } from "next-vibe/agent/models/public-catalog/uncensored-video/copy";
import {
  ContentLevel,
  type ContentLevelValue,
} from "next-vibe/agent/skills/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { H2, H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { ArticleScroll } from "@/_pages/(unbottled)/story/_shared/article";
import { CardLink } from "@/_pages/(unbottled)/story/_shared/marketing";
import { getApiAccessPrices } from "@/api-keys/access";
import { configScopedTranslation } from "@/env/i18n";
import {
  FREE_CREDIT_ALLOWANCE,
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { formatCreditPrice } from "@/products/credit-money";
import { buildFaqStructuredData } from "@/seo/faq-structured-data";

const TIER_RANK: Record<typeof ContentLevelValue, number> = {
  [ContentLevel.UNCENSORED]: 0,
  [ContentLevel.OPEN]: 1,
  [ContentLevel.MAINSTREAM]: 2,
};

const LINK_CLASS =
  "font-medium text-primary underline-offset-4 hover:underline";

/**
 * Answer-first overview, live model price/tier comparison table, FAQ JSON-LD
 * and internal links for the /media-studio/image and /media-studio/video studio pages.
 */
export function CreateAnswerSection({
  locale,
  kind,
  models,
}: {
  locale: CountryLanguage;
  kind: CreateKind;
  models: readonly StudioModel[];
}): JSX.Element | null {
  if (kind !== "image" && kind !== "video") {
    return null;
  }
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const sorted = models.toSorted(
    (a, b) =>
      TIER_RANK[a.content] - TIER_RANK[b.content] ||
      a.rate - b.rate ||
      a.name.localeCompare(b.name),
  );
  const uncensored = sorted.filter(
    (m) => m.content === ContentLevel.UNCENSORED,
  );
  const byRate = sorted.toSorted((a, b) => a.rate - b.rate);
  const cheapest = byRate[0];
  const cheapestUncensored = uncensored[0];
  const { subPrice } = getApiAccessPrices(locale);
  const formatPrice = (credits: number): string => formatMoney(credits, locale);
  const stats = {
    ...(kind === "video" &&
      videoCopyParams(
        locale,
        models.map((m) => m.id),
      )),
    appName,
    modelCount: sorted.length,
    uncensoredCount: uncensored.length,
    guestCredits: formatNumber(FREE_CREDIT_ALLOWANCE.guest, locale),
    freeCredits: formatNumber(FREE_CREDIT_SIGNED_IN_TOTAL, locale),
    maxCredits: formatNumber(FREE_CREDIT_MAX_TOTAL, locale),
    subPrice,
    cheapestName: cheapest?.name ?? "",
    cheapestCredits: formatCreditPrice(cheapest?.rate ?? 0, locale),
    cheapestPrice: cheapest ? formatPrice(cheapest.rate) : "",
    uncensoredName: cheapestUncensored?.name ?? "",
    uncensoredCredits: formatCreditPrice(cheapestUncensored?.rate ?? 0, locale),
    uncensoredPrice: cheapestUncensored
      ? formatPrice(cheapestUncensored.rate)
      : "",
  };

  const faq = (["uncensored", "free", "api"] as const).map((key) => ({
    key,
    question: t(`answer.${kind}.faq.${key}.q`, stats),
    answer: t(`answer.${kind}.faq.${key}.a`, stats),
  }));

  const unitKey = kind === "image" ? "units.image" : "units.video";

  return (
    <Section
      id="model-comparison"
      className="mt-10 flex min-w-0 flex-col gap-8 border-t border-border pt-10 sm:mt-12"
    >
      <JsonLd id={`create-${kind}-faq`} data={buildFaqStructuredData(faq)} />
      <Div className="flex max-w-3xl flex-col gap-3">
        <H2 className="m-0 border-0 pb-0 text-2xl font-semibold tracking-tight">
          {t(`answer.${kind}.heading`, stats)}
        </H2>
        <P className="m-0 text-base leading-relaxed text-muted-foreground">
          {t(`answer.${kind}.lead`, stats)}
        </P>
      </Div>

      {sorted.length > 0 && (
        <Div className="flex min-w-0 flex-col gap-3">
          <H3 className="m-0 text-lg font-semibold">
            {t(`answer.${kind}.tableTitle`, stats)}
          </H3>
          <ArticleScroll>
            <Div className="overflow-hidden rounded-xl border border-border bg-card">
              <Table className="min-w-[36rem]">
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    {(
                      ["colModel", "colTier", "colInput", "colCost"] as const
                    ).map((col) => (
                      <TableHead
                        key={col}
                        className="text-xs font-semibold uppercase tracking-wide"
                      >
                        {t(`answer.table.${col}`)}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sorted.map((model) => (
                    <TableRow key={model.id} data-model={model.id}>
                      <TableCell className="align-top">
                        {model.detailPath ? (
                          <Link
                            href={`/${locale}${model.detailPath}`}
                            className={LINK_CLASS}
                          >
                            {model.name}
                          </Link>
                        ) : (
                          <Span className="font-medium">{model.name}</Span>
                        )}
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {tierName(model.content, locale)}
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {model.requiresImage
                          ? t("answer.table.imageRequired")
                          : model.acceptsImage
                            ? t("answer.table.textOrImage")
                            : t("answer.table.textOnly")}
                      </TableCell>
                      <TableCell className="align-top text-sm tabular-nums text-foreground">
                        <Span className="font-semibold">
                          {model.isLowestRate
                            ? t("hub.from", { price: formatPrice(model.rate) })
                            : formatPrice(model.rate)}
                        </Span>
                        <Span className="block text-xs text-muted-foreground">
                          {t(
                            model.isTokenPriced ? "units.tokenImage" : unitKey,
                            {
                              amount: model.isLowestRate
                                ? t("lowestAmount", {
                                    amount: formatCreditPrice(
                                      model.rate,
                                      locale,
                                    ),
                                  })
                                : formatCreditPrice(model.rate, locale),
                            },
                          )}
                        </Span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          </ArticleScroll>
        </Div>
      )}

      <Div className="flex max-w-3xl flex-col gap-5">
        <H3 className="m-0 text-lg font-semibold">{t("answer.faqTitle")}</H3>
        {faq.map(({ key, question, answer }) => (
          <Div key={key} className="flex flex-col gap-1.5">
            <P className="m-0 font-semibold text-foreground">{question}</P>
            <P className="m-0 text-sm leading-relaxed text-muted-foreground">
              {answer}
            </P>
          </Div>
        ))}
      </Div>

      <Div className="flex flex-col items-start">
        <CardLink
          href={
            kind === "image"
              ? `/${locale}/story/blog/uncensored-ai-image-generator`
              : `/${locale}/story/blog/ai-video-generators-compared`
          }
          label={t(`answer.${kind}.guideLink`)}
        />
        <CardLink
          href={`/${locale}/story/abliterated-ai-chat`}
          label={t("answer.links.abliterated")}
        />
        <CardLink
          href={`/${locale}/story/blog/ai-chat-no-sign-up`}
          label={t("answer.links.noSignUp")}
        />
        <CardLink
          href={`/${locale}/story/blog/uncensored-llm-api`}
          label={t("answer.links.api")}
        />
        <CardLink
          href={`/${locale}/story/uncensored-ai-faq`}
          label={t("answer.links.faq")}
        />
      </Div>
    </Section>
  );
}
