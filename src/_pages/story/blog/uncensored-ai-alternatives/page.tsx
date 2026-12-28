/**
 * Blog post: uncensored.ai alternatives.
 * /[locale]/story/blog/uncensored-ai-alternatives
 *
 * uncensored.ai facts (single model uncensored-lm 32K context, daily free cap
 * default 3, Pro $9.99/mo or $99.99/yr, API $0.05/request, payments, privacy
 * wording) were verified on UNCENSORED_AI_CHECKED_DATE (2026-11-27) and match
 * compare/_shared/platforms.ts (`PLATFORMS.uncensoredAi`). The alternatives
 * reuse the comparison research data (compare/_shared/platforms.ts + compare
 * i18n). Our own numbers (credits, plans, model counts, upstream providers)
 * are read live from config via loadUsFacts.
 */

import type { Metadata } from "next";
import { modelCopy } from "next-vibe/agent/models/public-catalog/model-copy";
import {
  OWN_WORLDVIEW_UNCENSORED_MODEL_ID,
  toModelSlug,
} from "next-vibe/agent/models/public-catalog/model-facts";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { EyeOff } from "next-vibe/ui/components/icons/EyeOff";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Scale } from "next-vibe/ui/components/icons/Scale";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { buildFaqStructuredData } from "@/_pages/_components/faq-structured-data";
import { configScopedTranslation } from "@/env/i18n";

import {
  ArticleBody,
  ArticleEnd,
  ArticleH3,
  ArticleHeader,
  ArticleLead,
  ArticleList,
  ArticleP,
  ArticleSection,
} from "../../_shared/article";
import { Callout, CardLink, Cta } from "../../_shared/marketing";
import {
  allPlansText,
  formatCompareDate,
  freeText,
  LINK_CLASS,
} from "../../compare/_shared/compare-data";
import { CompareInlineLinks } from "../../compare/_shared/compare-ui";
import {
  COMPARE_CHECKED_DATE,
  isVersusKey,
  platformCheckedDate,
  type PlatformKey,
  PLATFORMS,
  versusPath,
} from "../../compare/_shared/platforms";
import type { UsParams } from "../../compare/_shared/us-facts";
import { scopedTranslation as compareScopedTranslation } from "../../compare/i18n";
import {
  AlternativesComparison,
  alternativesFaq,
  AlternativesLinks,
  alternativesTotal,
} from "../_alternatives/comparison";
import { blogPostCategoryTitle } from "../posts-cards";
import type { RelatedModelLink } from "../related-models-data";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "uncensored-ai-alternatives";

/** uncensored.ai pricing figures (USD), verified 2026-11-27. */
const UAI_PRO_MONTH = 9.99;
const UAI_PRO_YEAR = 99.99;
const UAI_API_REQUEST = 0.05;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

/** The alternatives, in list order. */
const ALTERNATIVES: readonly PlatformKey[] = [
  "venice",
  "nanoGpt",
  "freedomGpt",
  "gabAi",
  "openRouter",
  "lmStudio",
];

const FAQ_KEYS: readonly (
  | "best"
  | "sameModel"
  | "free"
  | "api"
  | "media"
  | "private"
)[] = ["best", "sameModel", "free", "api", "media", "private"];

export interface UncensoredAiAlternativesPageData {
  locale: CountryLanguage;
  /** Our live facts, flattened for i18n (credits, plans, models, upstream). */
  us: UsParams;
  relatedModels: RelatedModelLink[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<UncensoredAiAlternativesPageData> {
  const { locale } = await params;
  const { loadUsFacts, usParams } =
    await import("../../compare/_shared/us-facts");
  const facts = await loadUsFacts(locale);
  const { loadRelatedModels } = await import("../related-models-data");
  return {
    locale,
    us: usParams(facts),
    relatedModels: await loadRelatedModels(SLUG),
  };
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale } = await params;
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: `story/blog/${SLUG}`,
    title: t("meta.title", { appName }),
    category: blogPostCategoryTitle(SLUG, locale),
    description: t("meta.description", { appName }),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
};

export function TanstackPage({
  locale,
  us,
  relatedModels,
}: UncensoredAiAlternativesPageData): JSX.Element {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { t: compareT } = compareScopedTranslation.scopedT(locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const usd = new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
  });
  const uaiChecked = platformCheckedDate("uncensoredAi");
  const uaiPlatform = PLATFORMS.uncensoredAi;
  const stats = {
    ...us,
    date: formatCompareDate(COMPARE_CHECKED_DATE, locale),
    uaiDate: formatCompareDate(uaiChecked, locale),
    count: ALTERNATIVES.length,
    proPrice: usd.format(UAI_PRO_MONTH),
    annualPrice: usd.format(UAI_PRO_YEAR),
    apiPrice: usd.format(UAI_API_REQUEST),
  };
  const faq = [
    ...FAQ_KEYS.map((key) => ({
      key,
      question: t(`faq.${key}.q`, stats),
      answer: t(`faq.${key}.a`, stats),
    })),
    alternativesFaq(SLUG, locale, us.appName),
  ];

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        readTime={t("hero.readTime")}
        post={{ slug: SLUG, locale }}
        title={t("hero.title")}
        subtitle={t("hero.subtitle", {
          ...stats,
          count: alternativesTotal(SLUG, ALTERNATIVES),
        })}
      />

      <ArticleBody>
        <Div className="flex flex-col gap-5">
          <ArticleLead>{t("intro.lead", stats)}</ArticleLead>
          <ArticleP>{t("intro.p2", stats)}</ArticleP>
        </Div>

        <ArticleSection
          id="uncensored-ai"
          title={t("uai.title")}
          intro={t("uai.intro", stats)}
        >
          <ArticleList
            items={[
              t("uai.model"),
              t("uai.price", stats),
              t("uai.api", stats),
              t("uai.media"),
              t("uai.privacy", stats),
            ]}
          />
          <ArticleP>{t("uai.why")}</ArticleP>
          <Span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {uaiPlatform.sources.map((source) => (
              <ExternalLink
                key={source.url}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={LINK_CLASS}
              >
                {compareT(`common.sourceKinds.${source.kind}`, {
                  name: uaiPlatform.name,
                })}
              </ExternalLink>
            ))}
          </Span>
        </ArticleSection>

        <ArticleSection
          id="criteria"
          title={t("criteria.title")}
          intro={t("criteria.intro")}
        >
          <ArticleList
            items={[
              t("criteria.models"),
              t("criteria.context"),
              t("criteria.api"),
              t("criteria.media"),
              t("criteria.privacy"),
            ]}
          />
        </ArticleSection>

        <AlternativesComparison
          locale={locale}
          slug={SLUG}
          us={us}
          platforms={ALTERNATIVES}
          title={t("table.title")}
        />

        <ArticleSection
          id="us"
          title={t("us.title", stats)}
          intro={t("us.intro", stats)}
        >
          <ArticleList
            items={[
              t("us.models", stats),
              t("us.switch", stats),
              t("us.media"),
              t("us.price", stats),
              t("us.api", stats),
            ]}
          />
          <ArticleP>{t("us.weak", stats)}</ArticleP>
          <Div className="flex flex-col">
            <CardLink
              href={`/${locale}${versusPath("uncensoredAi")}`}
              label={t("us.versusLink", stats)}
            />
            <CardLink
              href={`/${locale}/models/${toModelSlug(OWN_WORLDVIEW_UNCENSORED_MODEL_ID)}`}
              label={t("us.ownLink", stats)}
            />
            <CardLink
              href={`/${locale}/story/uncensored-ai`}
              label={t("us.hubLink")}
            />
          </Div>
        </ArticleSection>

        <ArticleSection
          id="alternatives"
          title={t("list.title", stats)}
          intro={t("list.intro", stats)}
        >
          {ALTERNATIVES.map((key, index) => {
            const platform = PLATFORMS[key];
            return (
              <Div
                key={key}
                data-platform={key}
                className="flex flex-col gap-3"
              >
                <ArticleH3>
                  {t("list.heading", {
                    number: index + 1,
                    name: platform.name,
                    kind: compareT(`common.kinds.${platform.kind}`),
                  })}
                </ArticleH3>
                <ArticleP>{compareT(`platforms.${key}.what`)}</ArticleP>
                <ArticleList
                  items={[
                    <Span key="models">
                      <Span className="font-semibold text-foreground">
                        {t("list.models")}
                      </Span>{" "}
                      {compareT(`platforms.${key}.models`)}
                    </Span>,
                    <Span key="filter">
                      <Span className="font-semibold text-foreground">
                        {t("list.filter")}
                      </Span>{" "}
                      {compareT(`platforms.${key}.filter`)}
                    </Span>,
                    <Span key="privacy">
                      <Span className="font-semibold text-foreground">
                        {t("list.privacy")}
                      </Span>{" "}
                      {compareT(`platforms.${key}.privacy`)}
                    </Span>,
                    <Span key="price">
                      <Span className="font-semibold text-foreground">
                        {t("list.price")}
                      </Span>{" "}
                      {t("list.priceValue", {
                        free: freeText(platform, compareT),
                        plans: allPlansText(platform, locale, compareT),
                      })}{" "}
                      {compareT(`platforms.${key}.pricingNote`)}
                    </Span>,
                    <Span key="pro">
                      <Span className="font-semibold text-foreground">
                        {t("list.pro")}
                      </Span>{" "}
                      {compareT(`platforms.${key}.pro1`)}
                    </Span>,
                    <Span key="con">
                      <Span className="font-semibold text-foreground">
                        {t("list.con")}
                      </Span>{" "}
                      {compareT(`platforms.${key}.con1`)}
                    </Span>,
                  ]}
                />
                <ArticleP>
                  <Span className="font-semibold text-foreground">
                    {t("list.forWho")}
                  </Span>{" "}
                  {compareT(`platforms.${key}.forWho`)}
                </ArticleP>
                {isVersusKey(key) ? (
                  <CardLink
                    href={`/${locale}${versusPath(key)}`}
                    label={t("list.versusLink", {
                      appName: us.appName,
                      name: platform.name,
                    })}
                  />
                ) : (
                  <Span className="text-sm">
                    <ExternalLink
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className={LINK_CLASS}
                    >
                      {t("list.visit", { name: platform.name })}
                    </ExternalLink>
                  </Span>
                )}
              </Div>
            );
          })}
        </ArticleSection>

        <ArticleSection
          id="privacy"
          title={t("privacy.title")}
          intro={t("privacy.intro")}
        >
          <ArticleList
            items={[
              t("privacy.uai"),
              t("privacy.us", stats),
              t("privacy.transit"),
            ]}
          />
          <Callout icon={EyeOff} tone="neutral">
            {t("privacy.callout")}
          </Callout>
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
            <CardLink
              href={`/${locale}/story/blog/abliterated-vs-uncensored-models`}
              label={t("faq.kindsLink")}
            />
            <CardLink
              href={`/${locale}/story/blog/uncensored-llm-api`}
              label={t("faq.apiLink")}
            />
            <CompareInlineLinks
              locale={locale}
              includeHub={false}
              versus={["uncensoredAi", "venice", "nanoGpt", "freedomGpt"]}
            />
          </Div>
        </ArticleSection>

        <AlternativesLinks locale={locale} exclude={SLUG} />

        <ArticleEnd
          post={{ slug: SLUG, locale }}
          relatedModels={relatedModels}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle", stats)}
          actions={
            <>
              <Cta
                href={`/${locale}/threads/incognito/new`}
                label={t("cta.start")}
                icon={MessageSquare}
              />
              <Cta
                href={`/${locale}/story/uncensored-ai`}
                label={t("cta.models")}
                icon={Scale}
                variant="secondary"
              />
            </>
          }
        />
      </ArticleBody>
    </Div>
  );
}

export default async function UncensoredAiAlternativesPostPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
