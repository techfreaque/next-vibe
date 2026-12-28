/**
 * Blog post: Venice vs NanoGPT.
 * /[locale]/story/blog/venice-vs-nanogpt
 *
 * Two pay-as-you-go providers side by side for chat users and API
 * developers. Every fact was read on the provider's own pages or public
 * model API on CHECKED and is linked in SOURCES. Prices are list prices,
 * formatted per locale here so every language shows the same numbers. Our
 * side (models, routes, credits) is read live from config.
 */

import type { Metadata } from "next";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { toModelSlug } from "next-vibe/agent/models/public-catalog/model-facts";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { Layers } from "next-vibe/ui/components/icons/Layers";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import type { JSX } from "react";

import { buildFaqStructuredData } from "@/_pages/_components/faq-structured-data";
import { API_DOCS_PATH } from "@/api-keys/constants";
import { configScopedTranslation } from "@/env/i18n";

import {
  ArticleBody,
  ArticleEnd,
  ArticleH3,
  ArticleHeader,
  ArticleLead,
  ArticleList,
  ArticleP,
  ArticleQuote,
  ArticleScroll,
  ArticleSection,
} from "../../_shared/article";
import { CardLink, Cta } from "../../_shared/marketing";
import {
  formatCompareDate,
  LINK_CLASS,
} from "../../compare/_shared/compare-data";
import { versusPath } from "../../compare/_shared/platforms";
import type { UsParams } from "../../compare/_shared/us-facts";
import { guideCards } from "../guide-cards";
import { requireBlogPostLocale } from "../post-locale";
import { blogPostSeoLocales } from "@/seo/blog-posts";
import type { RelatedModelLink } from "../related-models-data";
import { blogPostCategoryTitle } from "../posts-cards";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "venice-vs-nanogpt";
/** Day every fact in SOURCES was read on the provider's own pages. */
const CHECKED = "2026-12-03";

/** Plan and deposit list prices read on CHECKED (USD). */
const PRICES = {
  venicePro: 18,
  venicePlus: 68,
  veniceMax: 200,
  nanoPro: 12,
  nanoFirstCard: 1,
  nanoCard: 5,
  nanoCrypto: 0.1,
} as const;

/** Plan limits read on CHECKED. */
const LIMITS = {
  veniceFreeText: 10,
  veniceFreeImages: 15,
  veniceProImages: 1000,
  nanoProTokensM: 60,
  nanoProImages: 100,
} as const;

/**
 * GLM 5.3 Flash Uncensored on both public model APIs on CHECKED: USD per
 * million tokens and the maximum reply length. Venice id
 * `glm-5-3-flash-uncensored`, NanoGPT id `z-ai/glm-5.3-flash-uncensored`.
 */
const GLM = {
  venice: { input: 0.165, output: 0.55, cache: 0.033, maxOut: 131072 },
  nano: { input: 0.2, output: 0.8, cache: 0.07, maxOut: 32768 },
} as const;

/** Model counts from both model APIs on CHECKED (text models). */
const CATALOG = { venice: 136, nano: 607 } as const;

/** Illustrative cost math, not a measurement: one request of this size. */
const CONTEXT_TOKENS = 8000;
const REPLY_TOKENS = 400;

const ROWS = [
  "what",
  "free",
  "plan",
  "payg",
  "pay",
  "account",
  "storage",
  "private",
  "api",
  "catalog",
  "glm",
] as const;

const SOURCES = [
  { key: "venicePricing", url: "https://venice.ai/pricing" },
  { key: "veniceApiPricing", url: "https://docs.venice.ai/overview/pricing" },
  { key: "venicePrivacy", url: "https://venice.ai/privacy" },
  { key: "veniceAbout", url: "https://docs.venice.ai/overview/about-venice" },
  { key: "veniceFaq", url: "https://venice.ai/faqs/all" },
  {
    key: "veniceModels",
    url: "https://api.venice.ai/api/v1/models?type=text",
  },
  { key: "nanoPricing", url: "https://nano-gpt.com/pricing" },
  { key: "nanoPrivacy", url: "https://nano-gpt.com/privacy" },
  { key: "nanoDocs", url: "https://docs.nano-gpt.com/introduction" },
  {
    key: "nanoTee",
    url: "https://docs.nano-gpt.com/api-reference/tee-verification",
  },
  { key: "nanoTerms", url: "https://nano-gpt.com/terms" },
  {
    key: "nanoModels",
    url: "https://nano-gpt.com/api/v1/models?detailed=true",
  },
] as const;

const FAQ_KEYS = ["which", "cheaper", "zdr", "glm", "account"] as const;

const RELATED = [
  "venice-ai-alternatives",
  "nanogpt-alternatives",
  "uncensored-llm-api",
] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface PageData {
  locale: CountryLanguage;
  /** Our live facts, flattened for i18n (credits, plans, models, upstream). */
  us: UsParams;
  relatedModels: RelatedModelLink[];
}

export async function tanstackLoader({ params }: Props): Promise<PageData> {
  const locale = requireBlogPostLocale(SLUG, (await params).locale);
  const { loadUsFacts, usParams } =
    await import("../../compare/_shared/us-facts");
  const { loadRelatedModels } = await import("../related-models-data");
  return {
    locale,
    us: usParams(await loadUsFacts(locale)),
    relatedModels: await loadRelatedModels(SLUG),
  };
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const locale = requireBlogPostLocale(SLUG, (await params).locale);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: `story/blog/${SLUG}`,
    seoLocales: blogPostSeoLocales(SLUG),
    title: t("meta.title", { appName }),
    category: blogPostCategoryTitle(SLUG, locale),
    description: t("meta.description", { appName }),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
};

/** USD with as many decimals as the source price has, in the reader's format. */
function usd(amount: number, locale: CountryLanguage, digits = 2): string {
  return new Intl.NumberFormat(getLanguageFromLocale(locale), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: digits,
  }).format(amount);
}

function count(value: number, locale: CountryLanguage): string {
  return new Intl.NumberFormat(getLanguageFromLocale(locale)).format(value);
}

function sourceHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}

export function TanstackPage({
  locale,
  us,
  relatedModels,
}: PageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const perRequest = (price: { input: number; output: number }): number =>
    (CONTEXT_TOKENS * price.input + REPLY_TOKENS * price.output) / 1_000_000;
  const stats = {
    ...us,
    date: formatCompareDate(CHECKED, locale),
    venicePro: usd(PRICES.venicePro, locale),
    venicePlus: usd(PRICES.venicePlus, locale),
    veniceMax: usd(PRICES.veniceMax, locale),
    nanoPro: usd(PRICES.nanoPro, locale),
    nanoFirstCard: usd(PRICES.nanoFirstCard, locale),
    nanoCard: usd(PRICES.nanoCard, locale),
    nanoCrypto: usd(PRICES.nanoCrypto, locale),
    veniceFreeText: count(LIMITS.veniceFreeText, locale),
    veniceFreeImages: count(LIMITS.veniceFreeImages, locale),
    veniceProImages: count(LIMITS.veniceProImages, locale),
    nanoProTokens: count(LIMITS.nanoProTokensM, locale),
    nanoProImages: count(LIMITS.nanoProImages, locale),
    veniceIn: usd(GLM.venice.input, locale, 3),
    veniceOut: usd(GLM.venice.output, locale, 3),
    veniceCache: usd(GLM.venice.cache, locale, 3),
    veniceMaxOut: count(GLM.venice.maxOut, locale),
    nanoIn: usd(GLM.nano.input, locale, 3),
    nanoOut: usd(GLM.nano.output, locale, 3),
    nanoCache: usd(GLM.nano.cache, locale, 3),
    nanoMaxOut: count(GLM.nano.maxOut, locale),
    veniceCatalog: count(CATALOG.venice, locale),
    nanoCatalog: count(CATALOG.nano, locale),
    contextTokens: count(CONTEXT_TOKENS, locale),
    replyTokens: count(REPLY_TOKENS, locale),
    venicePerRequest: usd(perRequest(GLM.venice), locale, 4),
    nanoPerRequest: usd(perRequest(GLM.nano), locale, 4),
    venicePerThousand: usd(perRequest(GLM.venice) * 1000, locale),
    nanoPerThousand: usd(perRequest(GLM.nano) * 1000, locale),
  };
  const faq = FAQ_KEYS.map((key) => ({
    key,
    question: t(`faq.${key}.q`, stats),
    answer: t(`faq.${key}.a`, stats),
  }));
  const glmSlug = toModelSlug(ChatModelId.GLM_5_3_FLASH_UNCENSORED);

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        readTime={t("hero.readTime")}
        post={{ slug: SLUG, locale }}
        title={t("hero.title")}
        subtitle={t("hero.subtitle", stats)}
      />

      <ArticleBody>
        <Div className="flex flex-col gap-5">
          <ArticleLead>{t("intro.lead")}</ArticleLead>
          <ArticleP>{t("intro.p2", stats)}</ArticleP>
        </Div>

        <ArticleSection id="answer" title={t("answer.title")}>
          <ArticleList
            items={[t("answer.a", stats), t("answer.b", stats), t("answer.c")]}
          />
        </ArticleSection>

        <ArticleSection
          id="table"
          title={t("table.title")}
          intro={t("table.intro", stats)}
        >
          <ArticleScroll>
            <Div className="overflow-hidden rounded-xl border border-border bg-card">
              <Table className="min-w-[40rem]">
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    {(["colTopic", "colA", "colB"] as const).map((col) => (
                      <TableHead
                        key={col}
                        className="text-xs font-semibold uppercase tracking-wide"
                      >
                        {t(`table.${col}`)}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROWS.map((row) => (
                    <TableRow key={row} data-row={row}>
                      <TableCell className="align-top text-sm font-semibold text-foreground">
                        {t(`table.rows.${row}.label`)}
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {t(`table.rows.${row}.a`, stats)}
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {t(`table.rows.${row}.b`, stats)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          </ArticleScroll>
        </ArticleSection>

        <ArticleSection
          id="cost"
          title={t("cost.title")}
          intro={t("cost.intro", stats)}
        >
          <ArticleList
            items={[t("cost.a", stats), t("cost.b", stats), t("cost.c", stats)]}
          />
          <ArticleP>{t("cost.math", stats)}</ArticleP>
        </ArticleSection>

        <ArticleSection
          id="example"
          title={t("example.title")}
          intro={t("example.intro")}
        >
          <ArticleQuote cite={t("example.inputLabel")}>
            {t("example.input")}
          </ArticleQuote>
          <ArticleH3>{t("example.aTitle")}</ArticleH3>
          <ArticleList
            ordered
            items={[t("example.aOne"), t("example.aTwo"), t("example.aThree")]}
          />
          <ArticleH3>{t("example.bTitle")}</ArticleH3>
          <ArticleList
            ordered
            items={[
              t("example.bOne"),
              t("example.bTwo"),
              t("example.bThree"),
              t("example.bFour", stats),
            ]}
          />
        </ArticleSection>

        <ArticleSection id="criteria" title={t("criteria.title")}>
          <ArticleH3>{t("criteria.aTitle")}</ArticleH3>
          <ArticleList
            items={[
              t("criteria.aOne"),
              t("criteria.aTwo"),
              t("criteria.aThree"),
            ]}
          />
          <ArticleH3>{t("criteria.bTitle")}</ArticleH3>
          <ArticleList
            items={[
              t("criteria.bOne"),
              t("criteria.bTwo"),
              t("criteria.bThree"),
            ]}
          />
        </ArticleSection>

        <ArticleSection
          id="limits"
          title={t("limits.title")}
          intro={t("limits.intro")}
        >
          <ArticleList
            items={[
              t("limits.one"),
              t("limits.two"),
              t("limits.three"),
              t("limits.four"),
            ]}
          />
        </ArticleSection>

        <ArticleSection
          id="us"
          title={t("us.title", stats)}
          intro={t("us.intro", stats)}
        >
          <ArticleList
            items={[
              t("us.cards"),
              t("us.models", stats),
              t("us.privacy"),
              t("us.api", stats),
            ]}
          />
          <ArticleP>{t("us.weak", stats)}</ArticleP>
          <Div className="flex flex-col">
            <CardLink
              href={`/${locale}/${API_DOCS_PATH}`}
              label={t("us.skillsLink")}
            />
            <CardLink href={`/${locale}/models`} label={t("us.buildLink")} />
            <CardLink
              href={`/${locale}/models/${glmSlug}`}
              label={t("us.modelLink")}
            />
            <CardLink
              href={`/${locale}${versusPath("venice")}`}
              label={t("us.versusLink", stats)}
            />
            <CardLink
              href={`/${locale}${versusPath("nanoGpt")}`}
              label={t("us.versusNanoLink", stats)}
            />
          </Div>
        </ArticleSection>

        <ArticleSection id="faq" title={t("faq.title")}>
          <JsonLd id="faq-structured-data" data={buildFaqStructuredData(faq)} />
          {faq.map(({ key, question, answer }) => (
            <Div key={key} className="flex flex-col gap-2">
              <ArticleH3>{question}</ArticleH3>
              <ArticleP>{answer}</ArticleP>
            </Div>
          ))}
          <Div className="flex flex-col">
            {guideCards(locale, RELATED).map((card) => (
              <CardLink
                key={card.slug}
                href={`/${locale}${card.path}`}
                label={card.title}
              />
            ))}
          </Div>
        </ArticleSection>

        <ArticleSection
          id="sources"
          title={t("sources.title")}
          intro={t("sources.intro", stats)}
        >
          <ArticleList
            items={SOURCES.map(({ key, url }) => (
              <Span key={key}>
                {t(`sources.items.${key}`)}{" "}
                <ExternalLink
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={LINK_CLASS}
                >
                  {sourceHost(url)}
                </ExternalLink>
              </Span>
            ))}
          />
        </ArticleSection>

        <ArticleEnd
          post={{ slug: SLUG, locale }}
          relatedModels={relatedModels}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle", stats)}
          actions={
            <>
              <Cta
                href={`/${locale}/models/${glmSlug}`}
                label={t("cta.start")}
                icon={Layers}
              />
              <Cta
                href={`/${locale}/threads/incognito/new`}
                label={t("cta.chat")}
                icon={MessageSquare}
                variant="secondary"
              />
            </>
          }
        />
      </ArticleBody>
    </Div>
  );
}

export default async function VeniceVsNanoGptPostPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
