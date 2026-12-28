/**
 * Blog post: GLM 5.3 uncensored. Which of the two uncensored GLM 5.3 builds
 * to pick for speed, cost and context, with the verified identifiers for
 * Z.ai, Hugging Face and our chat and API.
 * /[locale]/story/blog/glm-uncensored-model-guide
 *
 * Our IDs, parameter count, context, tool support and prices come from the
 * model registry (loadModelRowsByIds). Z.ai's base IDs and published specs
 * are cited in the sources list, checked SOURCES_CHECKED.
 */

import type { Metadata } from "next";
import {
  chatModelDefinitions,
  ChatModelId,
} from "next-vibe/agent/ai-stream/models";
import { formatContextWindow } from "next-vibe/agent/models/context-window";
import {
  modelCopy,
  modelFact,
} from "next-vibe/agent/models/public-catalog/model-copy";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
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
import {
  API_KEY_PLACEHOLDER,
  buildPublicApiBaseUrl,
} from "@/api-keys/coding-tools";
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
  ArticleScroll,
  ArticleSection,
  InlineCode,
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

const SLUG = "glm-uncensored-model-guide";

/** Day the primary sources below were last read. */
const SOURCES_CHECKED = "2026-12-03";

/** Primary sources, in the order the post uses them. */
const SOURCES = [
  { key: "zaiFull", url: "https://docs.z.ai/guides/llm/glm-5.3" },
  { key: "zaiFlash", url: "https://docs.z.ai/guides/llm/glm-5.3-flash" },
  { key: "hfFull", url: "https://huggingface.co/zai-org/GLM-5.3" },
  { key: "hfFlash", url: "https://huggingface.co/zai-org/GLM-5.3-Flash" },
  {
    key: "veniceFlash",
    url: "https://docs.venice.ai/models/glm-5-3-flash-uncensored",
  },
  {
    key: "nanoFull",
    url: "https://nano-gpt.com/models/text/z-ai/glm-5.3-uncensored",
  },
  {
    key: "nanoFlash",
    url: "https://nano-gpt.com/models/text/z-ai/glm-5.3-flash-uncensored",
  },
  {
    key: "hfSearch",
    url: "https://huggingface.co/models?search=glm-5.3%20abliterated",
  },
] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

const FLASH_ID = ChatModelId.GLM_5_3_FLASH_UNCENSORED;
const FULL_ID = ChatModelId.GLM_5_3_UNCENSORED;

/** Uncensored builds first, then the stock models they come from. */
const MODEL_IDS: readonly ChatModelId[] = [
  FLASH_ID,
  FULL_ID,
  ChatModelId.GLM_5_3_FLASH,
  ChatModelId.GLM_5_3,
];

const PAIRS: readonly (readonly [ChatModelId, ChatModelId])[] = [
  [FLASH_ID, FULL_ID],
  [ChatModelId.GLM_5_3_FLASH, FLASH_ID],
  [ChatModelId.GLM_5_3, FULL_ID],
];

/** Identifiers per variant: Z.ai API and Hugging Face base repo (Z.ai docs). */
const IDENTIFIERS = [
  {
    key: "flash",
    id: FLASH_ID,
    zai: "glm-5.3-flash",
    hf: "zai-org/GLM-5.3-Flash",
  },
  { key: "full", id: FULL_ID, zai: "glm-5.3", hf: "zai-org/GLM-5.3" },
] as const;

/** Rows of the decision table, each with a cell per variant. */
const DECIDE_KEYS: readonly (
  | "speed"
  | "cost"
  | "context"
  | "images"
  | "reasoning"
  | "bestFor"
)[] = ["speed", "cost", "context", "images", "reasoning", "bestFor"];

const FAQ_KEYS: readonly (
  | "which"
  | "ids"
  | "abliterated"
  | "local"
  | "api"
  | "free"
)[] = ["which", "ids", "abliterated", "local", "api", "free"];

export interface GlmUncensoredGuideData {
  locale: CountryLanguage;
  us: UsParams;
  rows: UncensoredRow[];
  pairs: ComparePair[];
  baseUrl: string;
}

export async function tanstackLoader({
  params,
}: Props): Promise<GlmUncensoredGuideData> {
  const locale = requireBlogPostLocale(SLUG, (await params).locale);
  const { loadUsFacts, usParams } =
    await import("../../compare/_shared/us-facts");
  const [facts, rows, pairs] = await Promise.all([
    loadUsFacts(locale),
    loadModelRowsByIds(MODEL_IDS, locale),
    loadComparePairs(PAIRS),
  ]);
  return {
    locale,
    us: usParams(facts),
    rows,
    pairs,
    baseUrl: buildPublicApiBaseUrl(envClient.NEXT_PUBLIC_APP_URL, locale),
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

function pythonSample(
  baseUrl: string,
  models: readonly string[],
  prompt: string,
): string {
  return `from openai import OpenAI

client = OpenAI(
    base_url="${baseUrl}",
    api_key="${API_KEY_PLACEHOLDER}",
)

for model in ${JSON.stringify(models)}:
    reply = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": ${JSON.stringify(prompt)}}],
    )
    print(model, reply.usage)
    print(reply.choices[0].message.content)`;
}

export function TanstackPage({
  locale,
  us,
  rows,
  pairs,
  baseUrl,
}: GlmUncensoredGuideData): JSX.Element {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const flash = pickRow(rows, [FLASH_ID]);
  const full = pickRow(rows, [FULL_ID]);
  const variants = [flash, full].filter(
    (row): row is UncensoredRow => row !== undefined,
  );
  const flashParams = flash?.parameterCount ?? null;
  const stats = {
    ...us,
    count: variants.length,
    flashContext: formatContextWindow(
      chatModelDefinitions[FLASH_ID].contextWindow,
      locale,
    ),
    fullContext: formatContextWindow(
      chatModelDefinitions[FULL_ID].contextWindow,
      locale,
    ),
    flashName: modelFact(flash, (m) => m.name),
    flashId: modelFact(flash, (m) => m.id),
    flashPrice: modelFact(flash, (m) => m.messagePrice),
    fullName: modelFact(full, (m) => m.name),
    fullId: modelFact(full, (m) => m.id),
    fullPrice: modelFact(full, (m) => m.messagePrice),
    flashQ4: flashParams === null ? 0 : weightGigabytes(flashParams, 4),
    checked: formatCompareDate(SOURCES_CHECKED, locale),
  };
  const faq = FAQ_KEYS.map((key) => ({
    key,
    question: t(`faq.${key}.q`, stats),
    answer: t(`faq.${key}.a`, stats),
  }));
  const examplePrompt = t("example.apiPrompt");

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

        {rows.length > 0 && (
          <ArticleSection
            id="models"
            title={t("models.title", stats)}
            intro={t("models.intro")}
          >
            <UncensoredModelTable
              rows={rows}
              columns={["apiId", "params", "context", "tools", "price", "chat"]}
              locale={locale}
              labels={{
                model: t("models.colModel"),
                apiId: t("models.colId"),
                params: t("models.colParams"),
                context: t("models.colContext"),
                tools: t("models.colTools"),
                price: t("models.colPrice"),
                chat: t("models.colChat"),
                chatLink: (name) => t("models.chatLink", { model: name }),
                yes: t("models.yes"),
                no: t("models.no"),
                unknown: t("models.unknown"),
                paramsValue: (billions) =>
                  t("models.paramsValue", { count: billions }),
              }}
            />
            <ArticleP>{t("models.footnote", stats)}</ArticleP>
          </ArticleSection>
        )}

        {flash !== undefined && full !== undefined && (
          <ArticleSection
            id="decide"
            title={t("decide.title")}
            intro={t("decide.intro")}
          >
            <ArticleScroll>
              <Div className="overflow-hidden rounded-xl border border-border bg-card">
                <Table className="min-w-[36rem]">
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead className="text-xs font-semibold uppercase tracking-wide">
                        {t("decide.colCriterion")}
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wide">
                        {flash.name}
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wide">
                        {full.name}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DECIDE_KEYS.map((key) => (
                      <TableRow key={key}>
                        <TableCell className="align-top font-medium">
                          {t(`decide.${key}.label`)}
                        </TableCell>
                        <TableCell className="align-top text-sm text-muted-foreground">
                          {t(`decide.${key}.flash`, stats)}
                        </TableCell>
                        <TableCell className="align-top text-sm text-muted-foreground">
                          {t(`decide.${key}.full`, stats)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Div>
            </ArticleScroll>
            <Callout icon={Cpu} tone="neutral">
              {t("decide.callout", stats)}
            </Callout>
          </ArticleSection>
        )}

        {variants.length > 0 && (
          <ArticleSection
            id="example"
            title={t("example.title")}
            intro={t("example.intro")}
          >
            {flash !== undefined && (
              <Div className="flex flex-col gap-2" data-model={flash.id}>
                <ArticleH3>{t("example.flashTitle", stats)}</ArticleH3>
                <ArticleP>{t("example.flashTask")}</ArticleP>
                <ArticleP>{t("example.flashWhy", stats)}</ArticleP>
                <CardLink
                  href={flash.chatHref}
                  label={t("example.chatLink", { model: flash.name })}
                />
              </Div>
            )}
            {full !== undefined && (
              <Div className="flex flex-col gap-2" data-model={full.id}>
                <ArticleH3>{t("example.fullTitle", stats)}</ArticleH3>
                <ArticleP>{t("example.fullTask")}</ArticleP>
                <ArticleP>{t("example.fullWhy", stats)}</ArticleP>
                <CardLink
                  href={full.chatHref}
                  label={t("example.chatLink", { model: full.name })}
                />
              </Div>
            )}
            <ArticleH3>{t("example.apiTitle")}</ArticleH3>
            <ArticleP>{t("example.apiIntro", stats)}</ArticleP>
            <ArticleCode
              code={pythonSample(
                baseUrl,
                variants.map((row) => row.id),
                examplePrompt,
              )}
              language="python"
              filename="glm_uncensored.py"
            />
            <CardLink
              href={`/${locale}/${API_DOCS_PATH}`}
              label={t("example.docsLink")}
            />
          </ArticleSection>
        )}

        <ArticleSection
          id="identifiers"
          title={t("identifiers.title")}
          intro={t("identifiers.intro")}
        >
          <ArticleScroll>
            <Div className="overflow-hidden rounded-xl border border-border bg-card">
              <Table className="min-w-[36rem]">
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("identifiers.colVariant")}
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("identifiers.colZai")}
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("identifiers.colHf")}
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wide">
                      {t("identifiers.colOurs", stats)}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {IDENTIFIERS.map((entry) => {
                    const row = pickRow(rows, [entry.id]);
                    return (
                      <TableRow key={entry.key}>
                        <TableCell className="align-top font-medium">
                          {t(`identifiers.${entry.key}`)}
                        </TableCell>
                        <TableCell className="align-top text-sm">
                          <InlineCode>{entry.zai}</InlineCode>
                        </TableCell>
                        <TableCell className="align-top text-sm">
                          <InlineCode>{entry.hf}</InlineCode>
                        </TableCell>
                        <TableCell className="align-top text-sm">
                          {row === undefined ? (
                            t("identifiers.none")
                          ) : (
                            <InlineCode>{row.id}</InlineCode>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Div>
          </ArticleScroll>
          <ArticleP>{t("identifiers.base")}</ArticleP>
          <ArticleP>{t("identifiers.local", stats)}</ArticleP>
          <CardLink
            href={`/${locale}/story/blog/uncensored-llm-without-gpu`}
            label={t("identifiers.noGpuLink")}
          />
        </ArticleSection>

        <ArticleSection
          id="builds"
          title={t("builds.title")}
          intro={t("builds.intro")}
        >
          <ArticleList
            items={[
              t("builds.venice"),
              t("builds.nano"),
              t("builds.ours", stats),
            ]}
          />
          <Callout icon={Layers} tone="neutral">
            {t("builds.callout", stats)}
          </Callout>
          <CardLink
            href={`/${locale}/story/blog/abliterated-vs-uncensored-models`}
            label={t("builds.explainerLink")}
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
              t("limits.experimental"),
              t("limits.thinking"),
              t("limits.worldview", stats),
              t("limits.facts"),
            ]}
          />
          <Callout icon={ShieldOff} tone="neutral">
            {t("limits.callout", stats)}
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
              href={`/${locale}/story/blog/uncensored-llm-api`}
              label={t("faq.apiLink")}
            />
            <CardLink
              href={`/${locale}/story/blog/deepseek-uncensored`}
              label={t("faq.deepseekLink")}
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
                href={flash?.chatHref ?? `/${locale}/threads/incognito/new`}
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

export default async function GlmUncensoredGuidePage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
