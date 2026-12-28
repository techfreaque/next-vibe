/**
 * Blog post: Chub AI vs Character.AI.
 * /[locale]/story/blog/chub-ai-vs-character-ai
 *
 * A decision guide on character portability: card formats, publishing,
 * adult content rules and privacy. Every competitor fact was read on the
 * platform's own docs or help center on CHECKED and is linked in SOURCES.
 * Prices are list prices from those pages, formatted per locale here so
 * every language shows the same numbers. Our side is read live from config.
 */

import type { Metadata } from "next";
import { roleplaySkillSkill } from "next-vibe/agent/skills/default-skills/roleplay-character/skill";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Theater } from "next-vibe/ui/components/icons/Theater";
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

const SLUG = "chub-ai-vs-character-ai";
/** Day every fact in SOURCES was read on the platform's own pages. */
const CHECKED = "2026-12-03";

/** List prices read on CHECKED: Chub docs (Mars) and character.ai/subscribe. */
const PRICES = { chubMars: 20, caiPlusYearly: 94.99 } as const;

/** Character.AI documented limits, read on CHECKED. */
const CAI = {
  definitionChars: 32000,
  lorebookMb: 10,
  exportWeeks: "3-4",
  linkDays: 7,
} as const;

const ROWS = [
  "what",
  "adult",
  "age",
  "models",
  "price",
  "format",
  "publish",
  "export",
  "training",
] as const;

const SOURCES = [
  { key: "chubStart", url: "https://docs.chub.ai/docs" },
  {
    key: "chubApi",
    url: "https://docs.chub.ai/docs/the-basics/api-connections",
  },
  {
    key: "chubCreate",
    url: "https://docs.chub.ai/docs/the-basics/character-creation",
  },
  {
    key: "chubLore",
    url: "https://docs.chub.ai/docs/advanced-setups/lorebooks",
  },
  {
    key: "chubChat",
    url: "https://docs.chub.ai/docs/the-basics/just-chatting",
  },
  {
    key: "chubThirdParty",
    url: "https://docs.chub.ai/docs/inference-api/usage-with-third-party-uis",
  },
  {
    key: "caiNsfw",
    url: "https://support.character.ai/hc/en-us/articles/15063955587611-What-about-NSFW",
  },
  {
    key: "caiAge",
    url: "https://support.character.ai/hc/en-us/articles/53182286684059-What-is-Age-Assurance",
  },
  { key: "caiPlans", url: "https://character.ai/subscribe" },
  {
    key: "caiLite",
    url: "https://support.character.ai/hc/en-us/articles/56173313531675-About-c-ai-lite",
  },
  {
    key: "caiDefinition",
    url: "https://support.character.ai/hc/en-us/articles/50609183646875-5-Character-Definition",
  },
  {
    key: "caiSharing",
    url: "https://support.character.ai/hc/en-us/articles/50609437175195",
  },
  {
    key: "caiDownload",
    url: "https://support.character.ai/hc/en-us/articles/56967715028891-How-do-I-download-my-data",
  },
  {
    key: "caiLorebook",
    url: "https://support.character.ai/hc/en-us/articles/54347105439515-Importing-Lorebooks",
  },
  {
    key: "caiTraining",
    url: "https://support.character.ai/hc/en-us/articles/42788047758747-How-do-I-manage-update-my-model-training-settings",
  },
  {
    key: "cardV2",
    url: "https://github.com/malfoyslastname/character-card-spec-v2",
  },
  {
    key: "cardV3",
    url: "https://github.com/kwaroran/character-card-spec-v3",
  },
] as const;

const FAQ_KEYS = ["which", "export", "move", "adult", "private"] as const;

const RELATED = [
  "chub-ai-alternatives",
  "character-ai-alternatives",
  "janitor-ai-vs-sillytavern",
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
  const stats = {
    ...us,
    date: formatCompareDate(CHECKED, locale),
    mars: usd(PRICES.chubMars, locale),
    caiPlus: usd(PRICES.caiPlusYearly, locale),
    definitionChars: count(CAI.definitionChars, locale),
    lorebookMb: count(CAI.lorebookMb, locale),
    exportWeeks: CAI.exportWeeks,
    linkDays: count(CAI.linkDays, locale),
  };
  const faq = FAQ_KEYS.map((key) => ({
    key,
    question: t(`faq.${key}.q`, stats),
    answer: t(`faq.${key}.a`, stats),
  }));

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
            ordered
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
              t("example.bFour"),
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
            <CardLink href={`/${locale}/skills`} label={t("us.skillsLink")} />
            <CardLink
              href={`/${locale}/story/build-a-skill`}
              label={t("us.buildLink")}
            />
            <CardLink
              href={`/${locale}/story/blog/ai-roleplay-without-filter`}
              label={t("us.modelLink")}
            />
            <CardLink
              href={`/${locale}${versusPath("characterAi")}`}
              label={t("us.versusLink", stats)}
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
                href={`/${locale}/skill/${roleplaySkillSkill.id}`}
                label={t("cta.start")}
                icon={Theater}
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

export default async function ChubAiVsCharacterAiPostPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
