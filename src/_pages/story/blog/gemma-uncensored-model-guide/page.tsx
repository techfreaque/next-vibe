/**
 * Blog post: Gemma 4 uncensored. What Google ships, how independent builders
 * modify the open weights, which uncensored Gemma builds run here and a worked
 * task per build.
 * /[locale]/story/blog/gemma-uncensored-model-guide
 *
 * Our IDs, context, strengths, tool support and prices come from the model
 * registry (loadModelRowsByIds). Google's sizes, license and safety notes and
 * the third-party builds are cited in the sources list, checked
 * SOURCES_CHECKED.
 */

import type { Metadata } from "next";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import {
  modelCopy,
  modelFact,
} from "next-vibe/agent/models/public-catalog/model-copy";
import { chatHref } from "next-vibe/agent/models/public-catalog/model-format";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { Cpu } from "next-vibe/ui/components/icons/Cpu";
import { Layers } from "next-vibe/ui/components/icons/Layers";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Scale } from "next-vibe/ui/components/icons/Scale";
import { ShieldOff } from "next-vibe/ui/components/icons/ShieldOff";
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
  ArticleScroll,
  ArticleSection,
} from "../../_shared/article";
import { ArticleCode } from "../../_shared/article-code";
import { Callout, CardLink, Cta } from "../../_shared/marketing";
import {
  formatCompareDate,
  LINK_CLASS,
} from "../../compare/_shared/compare-data";
import type { UsParams } from "../../compare/_shared/us-facts";
import { requireBlogPostLocale } from "../post-locale";
import { blogPostSeoLocales } from "@/seo/blog-posts";
import {
  type ComparePair,
  pickRow,
  UncensoredModelTable,
  type UncensoredRow,
  weightGigabytes,
} from "../uncensored-rows";
import { loadComparePairs, loadModelRowsByIds } from "../uncensored-rows-data";
import { blogPostCategoryTitle } from "../posts-cards";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "gemma-uncensored-model-guide";

/** Day the primary sources below were last read. */
const SOURCES_CHECKED = "2026-12-03";

/** Primary sources, in the order the post uses them. */
const SOURCES = [
  { key: "card", url: "https://gemma.ai/models/gemma-4/model-card/" },
  { key: "terms", url: "https://gemma.ai/resources/terms/" },
  { key: "veniceList", url: "https://docs.venice.ai/models/text" },
  {
    key: "veniceE2ee",
    url: "https://docs.venice.ai/models/gemma-4-26b-a4b-uncensored",
  },
  {
    key: "hfSearch",
    url: "https://huggingface.co/models?search=gemma-4%20abliterated",
  },
] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

const GEMMA_ID = ChatModelId.GEMMA_4_UNCENSORED;
const STORY_ID = ChatModelId.GEMMA_4_ROUTERHUB;
const STEP_UP_ID = ChatModelId.GLM_5_3_FLASH_UNCENSORED;

const MODEL_IDS: readonly ChatModelId[] = [GEMMA_ID, STORY_ID, STEP_UP_ID];

const PAIRS: readonly (readonly [ChatModelId, ChatModelId])[] = [
  [GEMMA_ID, STORY_ID],
  [GEMMA_ID, STEP_UP_ID],
];

/** Gemma 4 sizes as published on Google's model card. */
const GEMMA_SIZES = [
  {
    name: "E2B",
    params: "effective",
    count: 2.3,
    active: 0,
    context: "128K",
    inputs: "audio",
  },
  {
    name: "E4B",
    params: "effective",
    count: 4.5,
    active: 0,
    context: "128K",
    inputs: "audio",
  },
  {
    name: "12B",
    params: "dense",
    count: 11.95,
    active: 0,
    context: "256K",
    inputs: "audio",
  },
  {
    name: "26B A4B",
    params: "moe",
    count: 25.2,
    active: 3.8,
    context: "256K",
    inputs: "image",
  },
  {
    name: "31B",
    params: "dense",
    count: 30.7,
    active: 0,
    context: "256K",
    inputs: "image",
  },
] as const;

const FAQ_KEYS: readonly (
  | "exists"
  | "difference"
  | "which"
  | "legal"
  | "local"
  | "free"
)[] = ["exists", "difference", "which", "legal", "local", "free"];

export interface GemmaUncensoredGuideData {
  locale: CountryLanguage;
  us: UsParams;
  rows: UncensoredRow[];
  pairs: ComparePair[];
  /** Chat link to the fiction build with the example prompt filled in. */
  storyHref: string | null;
}

export async function tanstackLoader({
  params,
}: Props): Promise<GemmaUncensoredGuideData> {
  const locale = requireBlogPostLocale(SLUG, (await params).locale);
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { loadUsFacts, usParams } =
    await import("../../compare/_shared/us-facts");
  const [facts, rows, pairs] = await Promise.all([
    loadUsFacts(locale),
    loadModelRowsByIds(MODEL_IDS, locale),
    loadComparePairs(PAIRS),
  ]);
  const story = pickRow(rows, [STORY_ID]);
  return {
    locale,
    us: usParams(facts),
    rows,
    pairs,
    storyHref:
      story === undefined
        ? null
        : chatHref(
            locale,
            { id: STORY_ID, slug: story.slug, name: story.name },
            t("task.storyPrompt"),
          ),
  };
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const locale = requireBlogPostLocale(SLUG, (await params).locale);
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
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

export function TanstackPage({
  locale,
  us,
  rows,
  pairs,
  storyHref,
}: GemmaUncensoredGuideData): JSX.Element {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const gemma = pickRow(rows, [GEMMA_ID]);
  const story = pickRow(rows, [STORY_ID]);
  const stepUp = pickRow(rows, [STEP_UP_ID]);
  const builds = [gemma, story].filter(
    (row): row is UncensoredRow => row !== undefined,
  );
  const stats = {
    ...us,
    count: builds.length,
    gemmaName: modelFact(gemma, (m) => m.name),
    gemmaPrice: modelFact(gemma, (m) => m.messagePrice),
    storyName: modelFact(story, (m) => m.name),
    storyPrice: modelFact(story, (m) => m.messagePrice),
    stepUpName: modelFact(stepUp, (m) => m.name),
    q4Small: weightGigabytes(8, 4),
    q4Mid: weightGigabytes(11.95, 4),
    q4Moe: weightGigabytes(25.2, 4),
    q4Dense: weightGigabytes(30.7, 4),
    checked: formatCompareDate(SOURCES_CHECKED, locale),
  };
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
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

        <ArticleSection
          id="base"
          title={t("base.title")}
          intro={t("base.intro")}
        >
          <ArticleScroll>
            <Div className="overflow-hidden rounded-xl border border-border bg-card">
              <Table className="min-w-[32rem]">
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("base.colSize")}
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("base.colParams")}
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("base.colContext")}
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("base.colInputs")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {GEMMA_SIZES.map((size) => (
                    <TableRow key={size.name}>
                      <TableCell className="align-top font-medium">
                        {size.name}
                      </TableCell>
                      <TableCell className="align-top text-sm tabular-nums text-muted-foreground">
                        {t(`base.params.${size.params}`, {
                          count: number.format(size.count),
                          active: number.format(size.active),
                        })}
                      </TableCell>
                      <TableCell className="align-top text-sm tabular-nums text-muted-foreground">
                        {size.context}
                      </TableCell>
                      <TableCell className="align-top text-sm text-muted-foreground">
                        {t(`base.inputs.${size.inputs}`)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          </ArticleScroll>
          <ArticleList
            items={[
              t("base.license"),
              t("base.checkpoints"),
              t("base.safety"),
              t("base.cutoff"),
            ]}
          />
        </ArticleSection>

        <ArticleSection
          id="modified"
          title={t("modified.title")}
          intro={t("modified.intro")}
        >
          <ArticleH3>{t("modified.abliteratedTitle")}</ArticleH3>
          <ArticleP>{t("modified.abliterated")}</ArticleP>
          <ArticleH3>{t("modified.hereticTitle")}</ArticleH3>
          <ArticleP>{t("modified.heretic")}</ArticleP>
          <ArticleH3>{t("modified.finetuneTitle")}</ArticleH3>
          <ArticleP>{t("modified.finetune")}</ArticleP>
          <ArticleH3>{t("modified.checkTitle")}</ArticleH3>
          <ArticleList
            items={[
              t("modified.checkPublisher"),
              t("modified.checkBase"),
              t("modified.checkMethod"),
              t("modified.checkHost"),
            ]}
          />
          <CardLink
            href={`/${locale}/story/blog/abliterated-vs-uncensored-models`}
            label={t("modified.explainerLink")}
          />
        </ArticleSection>

        {rows.length > 0 && (
          <ArticleSection
            id="choices"
            title={t("choices.title", stats)}
            intro={t("choices.intro")}
          >
            <UncensoredModelTable
              rows={rows}
              columns={[
                "apiId",
                "context",
                "strengths",
                "tools",
                "price",
                "chat",
              ]}
              locale={locale}
              labels={{
                model: t("choices.colModel"),
                apiId: t("choices.colId"),
                context: t("choices.colContext"),
                strengths: t("choices.colStrengths"),
                tools: t("choices.colTools"),
                price: t("choices.colPrice"),
                chat: t("choices.colChat"),
                chatLink: (name) => t("choices.chatLink", { model: name }),
                yes: t("choices.yes"),
                no: t("choices.no"),
              }}
            />
            <ArticleP>{t("choices.footnote", stats)}</ArticleP>
            {gemma !== undefined && (
              <Div className="flex flex-col gap-2" data-model={gemma.id}>
                <ArticleH3>{gemma.name}</ArticleH3>
                <ArticleP>{t("choices.gemma", stats)}</ArticleP>
                <Callout icon={Layers} tone="warning">
                  {t("choices.gemmaStatus", stats)}
                </Callout>
              </Div>
            )}
            {story !== undefined && (
              <Div className="flex flex-col gap-2" data-model={story.id}>
                <ArticleH3>{story.name}</ArticleH3>
                <ArticleP>{t("choices.story", stats)}</ArticleP>
              </Div>
            )}
          </ArticleSection>
        )}

        {builds.length > 0 && (
          <ArticleSection
            id="task"
            title={t("task.title")}
            intro={t("task.intro")}
          >
            {gemma !== undefined && (
              <Div className="flex flex-col gap-2">
                <ArticleH3>{t("task.imageTitle", stats)}</ArticleH3>
                <ArticleP>{t("task.imageSteps")}</ArticleP>
                <ArticleCode
                  code={t("task.imagePrompt")}
                  language="text"
                  filename="prompt.txt"
                />
                <ArticleP>{t("task.imageWhy", stats)}</ArticleP>
                <CardLink
                  href={gemma.chatHref}
                  label={t("task.chatLink", { model: gemma.name })}
                />
              </Div>
            )}
            {story !== undefined && (
              <Div className="flex flex-col gap-2">
                <ArticleH3>{t("task.storyTitle", stats)}</ArticleH3>
                <ArticleCode
                  code={t("task.storyPrompt")}
                  language="text"
                  filename="prompt.txt"
                />
                <ArticleP>{t("task.storyWhy", stats)}</ArticleP>
                {storyHref !== null && (
                  <CardLink
                    href={storyHref}
                    label={t("task.storyLink", { model: story.name })}
                  />
                )}
              </Div>
            )}
            <ArticleP>{t("task.leave", stats)}</ArticleP>
          </ArticleSection>
        )}

        <ArticleSection
          id="local"
          title={t("local.title")}
          intro={t("local.intro")}
        >
          <ArticleList
            items={[
              t("local.small", stats),
              t("local.mid", stats),
              t("local.large", stats),
            ]}
          />
          <Callout icon={Cpu} tone="neutral">
            {t("local.callout")}
          </Callout>
          <CardLink
            href={`/${locale}/story/blog/uncensored-llm-without-gpu`}
            label={t("local.noGpuLink")}
          />
        </ArticleSection>

        {pairs.length > 0 && (
          <ArticleSection
            id="compare"
            title={t("compare.title")}
            intro={t("compare.intro")}
          >
            <Div className="flex flex-col">
              {pairs.map((pair) => (
                <CardLink
                  key={`${pair.a.slug}-${pair.b.slug}`}
                  href={`/${locale}${pair.path}`}
                  label={t("compare.link", { a: pair.a.name, b: pair.b.name })}
                />
              ))}
            </Div>
          </ArticleSection>
        )}

        <ArticleSection
          id="limits"
          title={t("limits.title")}
          intro={t("limits.intro")}
        >
          <ArticleList
            items={[
              t("limits.cutoff"),
              t("limits.reasoning"),
              t("limits.worldview", stats),
              t("limits.community"),
            ]}
          />
          <Callout icon={ShieldOff} tone="neutral">
            {t("limits.callout")}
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
              href={`/${locale}/story/abliterated-ai-chat`}
              label={t("faq.directoryLink")}
            />
            <CardLink
              href={`/${locale}/story/blog/ai-roleplay-without-filter`}
              label={t("faq.roleplayLink")}
            />
            <CardLink
              href={`/${locale}/story/blog/best-uncensored-llm`}
              label={t("faq.bestLink")}
            />
          </Div>
        </ArticleSection>

        <ArticleSection
          id="sources"
          title={t("sources.title")}
          intro={t("sources.intro", stats)}
        >
          <ArticleList
            items={SOURCES.map((source) => (
              <Span key={source.url} className="text-sm">
                <ExternalLink
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={LINK_CLASS}
                >
                  {t(`sources.${source.key}`)}
                </ExternalLink>
                <Span className="block break-all text-xs text-muted-foreground">
                  {source.url}
                </Span>
              </Span>
            ))}
          />
        </ArticleSection>

        <ArticleEnd
          post={{ slug: SLUG, locale }}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle", stats)}
          actions={
            <>
              <Cta
                href={
                  gemma?.chatHref ??
                  story?.chatHref ??
                  `/${locale}/threads/incognito/new`
                }
                label={t("cta.start")}
                icon={MessageSquare}
              />
              <Cta
                href={`/${locale}/models`}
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

export default async function GemmaUncensoredGuidePage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
