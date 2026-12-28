/**
 * Blog post: GLM 4.7 Flash Heretic, the exact checkpoint behind the name,
 * hosted vs local, and its chat format.
 * /[locale]/story/blog/glm-flash-heretic-guide
 *
 * Our hosted facts (name, context window, providers, legacy status,
 * successor) are read live from the model registry. Checkpoint, card and
 * provider facts come from the primary sources in SOURCES, read on
 * SOURCES_CHECKED. The rendered prompt was produced from the repo's
 * chat_template.jinja with transformers' Jinja settings.
 */

import type { Metadata } from "next";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { getEnvAvailability } from "next-vibe/agent/env-availability";
import {
  modelCopy,
  modelFact,
} from "next-vibe/agent/models/public-catalog/model-copy";
import {
  canonicalComparisonPath,
  getModelFacts,
} from "next-vibe/agent/models/public-catalog/model-facts";
import {
  chatHref,
  formatNumber,
} from "next-vibe/agent/models/public-catalog/model-format";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { Layers } from "next-vibe/ui/components/icons/Layers";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Scale } from "next-vibe/ui/components/icons/Scale";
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
import { LINK_CLASS } from "../../compare/_shared/compare-data";
import { requireBlogPostLocale } from "../post-locale";
import { blogPostSeoLocales } from "@/seo/blog-posts";
import { blogPostCategoryTitle } from "../posts-cards";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "glm-flash-heretic-guide";

/** Day every source below was opened and every number was read. */
const SOURCES_CHECKED = "2026-12-03";

const MODEL_ID = ChatModelId.GLM_4_7_FLASH_HERETIC;

const SOURCE_KEYS = [
  "base",
  "heretic",
  "ggufRepo",
  "tool",
  "venice",
  "veniceApi",
  "template",
  "search",
] as const;

type SourceKey = (typeof SOURCE_KEYS)[number];

const SOURCES: Record<SourceKey, string> = {
  base: "https://huggingface.co/zai-org/GLM-4.7-Flash",
  heretic: "https://huggingface.co/Olafangensan/GLM-4.7-Flash-heretic",
  ggufRepo: "https://huggingface.co/Olafangensan/GLM-4.7-Flash-heretic-GGUF",
  tool: "https://github.com/p-e-w/heretic",
  venice: "https://docs.venice.ai/models/text",
  veniceApi: "https://api.venice.ai/api/v1/models?type=text",
  template:
    "https://huggingface.co/Olafangensan/GLM-4.7-Flash-heretic/blob/main/chat_template.jinja",
  search: "https://huggingface.co/models?search=GLM-4.7-Flash-heretic",
};

/** The checkpoint chain, oldest first. Repo ids and dates from Hugging Face. */
const LINEAGE: readonly {
  key: "base" | "heretic" | "gguf";
  repo: string;
  created: string;
}[] = [
  { key: "base", repo: "zai-org/GLM-4.7-Flash", created: "2026-01-19" },
  {
    key: "heretic",
    repo: "Olafangensan/GLM-4.7-Flash-heretic",
    created: "2026-01-21",
  },
  {
    key: "gguf",
    repo: "Olafangensan/GLM-4.7-Flash-heretic-GGUF",
    created: "2026-01-21",
  },
];

const LOOKALIKES: readonly ("sameName" | "expanded" | "distill")[] = [
  "sameName",
  "expanded",
  "distill",
];

const DOCUMENTED: readonly (
  | "base"
  | "tool"
  | "params"
  | "evals"
  | "license"
)[] = ["base", "tool", "params", "evals", "license"];

const UNDOCUMENTED: readonly ("benchmarks" | "creative" | "hosted")[] = [
  "benchmarks",
  "creative",
  "hosted",
];

const CRITERIA: readonly (
  | "hardware"
  | "context"
  | "precision"
  | "privacy"
  | "legacy"
)[] = ["hardware", "context", "precision", "privacy", "legacy"];

const FAQ_KEYS: readonly (
  | "what"
  | "online"
  | "same"
  | "format"
  | "refusals"
  | "successor"
)[] = ["what", "online", "same", "format", "refusals", "successor"];

const MESSAGES_JSON = `[
  { "role": "system", "content": "You are a concise writing assistant." },
  { "role": "user", "content": "Give me three titles for a short story about a lighthouse keeper." }
]`;

const RENDERED_THINKING =
  "[gMASK]<sop><|system|>You are a concise writing assistant.<|user|>Give me three titles for a short story about a lighthouse keeper.<|assistant|><think>";

const RENDERED_NO_THINKING =
  "[gMASK]<sop><|system|>You are a concise writing assistant.<|user|>Give me three titles for a short story about a lighthouse keeper.<|assistant|></think>";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface HostedHereticFacts {
  name: string;
  contextWindow: number;
  providers: string[];
  isLegacy: boolean;
  chatHref: string;
  modelPath: string;
}

export interface HereticSuccessor {
  name: string;
  modelPath: string;
  comparePath: string;
}

export interface GlmHereticPostPageData {
  locale: CountryLanguage;
  hosted: HostedHereticFacts | null;
  successor: HereticSuccessor | null;
}

export async function tanstackLoader({
  params,
}: Props): Promise<GlmHereticPostPageData> {
  const locale = requireBlogPostLocale(SLUG, (await params).locale);
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const availability = await getEnvAvailability();
  const facts = getModelFacts(MODEL_ID, availability);
  if (facts === null) {
    return { locale, hosted: null, successor: null };
  }
  const next = facts.successor;
  return {
    locale,
    hosted: {
      name: facts.name.trim(),
      contextWindow: facts.contextWindow,
      providers: [...facts.providers],
      isLegacy: facts.isLegacy,
      chatHref: chatHref(locale, facts, t("format.input")),
      modelPath: `/${locale}/models/${facts.slug}`,
    },
    successor:
      next === null
        ? null
        : {
            name: next.name.trim(),
            modelPath: `/${locale}/models/${next.slug}`,
            comparePath: `/${locale}${canonicalComparisonPath(facts, next)}`,
          },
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

function formatDate(isoDay: string, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(getLanguageFromLocale(locale), {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDay}T00:00:00Z`));
}

function CodeStep({
  label,
  code,
  language,
  filename,
}: {
  label: string;
  code: string;
  language: string;
  filename: string;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Span className="text-sm font-semibold text-foreground">{label}</Span>
      <ArticleCode code={code} language={language} filename={filename} />
    </Div>
  );
}

export function TanstackPage({
  locale,
  hosted,
  successor,
}: GlmHereticPostPageData): JSX.Element {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const checked = formatDate(SOURCES_CHECKED, locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const stats = {
    appName,
    successor: modelFact(successor, (m) => m.name),
  };
  const faq = FAQ_KEYS.filter(
    (key) => key !== "successor" || successor !== null,
  ).map((key) => ({
    key,
    question: t(`faq.${key}.q`),
    answer: t(`faq.${key}.a`, stats),
  }));

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        readTime={t("hero.readTime")}
        post={{ slug: SLUG, locale }}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
      />

      <ArticleBody>
        <Div className="flex flex-col gap-5">
          <ArticleLead>{t("intro.lead")}</ArticleLead>
          <ArticleP>{t("intro.p2")}</ArticleP>
        </Div>

        <ArticleSection
          id="checkpoint"
          title={t("checkpoint.title")}
          intro={t("checkpoint.intro", { checked })}
        >
          <ArticleScroll>
            <Table className="min-w-[36rem]">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("checkpoint.colStep")}</TableHead>
                  <TableHead>{t("checkpoint.colRepo")}</TableHead>
                  <TableHead>{t("checkpoint.colCreated")}</TableHead>
                  <TableHead>{t("checkpoint.colWhat")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {LINEAGE.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell className="font-semibold">
                      {t(`checkpoint.${row.key}.step`)}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.repo}
                    </TableCell>
                    <TableCell>{formatDate(row.created, locale)}</TableCell>
                    <TableCell>{t(`checkpoint.${row.key}.what`)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ArticleScroll>
          <ArticleP>{t("checkpoint.params")}</ArticleP>
          <ArticleH3>{t("checkpoint.lookalikesTitle")}</ArticleH3>
          <ArticleList
            items={LOOKALIKES.map((key) => t(`checkpoint.lookalikes.${key}`))}
          />
          <Callout icon={Layers} tone="neutral">
            {t("checkpoint.callout")}
          </Callout>
        </ArticleSection>

        <ArticleSection
          id="online"
          title={t("online.title")}
          intro={t("online.intro", { checked })}
        >
          <ArticleList
            items={[
              t("online.veniceId"),
              t("online.venicePrecision"),
              t("online.veniceContext"),
              t("online.veniceReasoning"),
            ]}
          />
          <ArticleH3>{t("online.oursTitle", { appName })}</ArticleH3>
          {hosted === null ? (
            <ArticleP>{t("online.unavailable", { appName })}</ArticleP>
          ) : (
            <>
              <ArticleList
                items={[
                  t("online.oursName", { name: hosted.name }),
                  t("online.oursContext", {
                    tokens: formatNumber(hosted.contextWindow, locale),
                  }),
                  t("online.oursProviders", {
                    providers: hosted.providers.join(", "),
                  }),
                  hosted.isLegacy
                    ? successor === null
                      ? t("online.oursLegacy")
                      : t("online.oursLegacySuccessor", {
                          successor: successor.name,
                        })
                    : t("online.oursCurrent"),
                ]}
              />
              <Div className="flex flex-col">
                <CardLink
                  href={hosted.modelPath}
                  label={t("online.modelLink", { name: hosted.name })}
                />
                {successor !== null && (
                  <CardLink
                    href={successor.comparePath}
                    label={t("online.compareLink", {
                      name: hosted.name,
                      successor: successor.name,
                    })}
                  />
                )}
              </Div>
            </>
          )}
        </ArticleSection>

        <ArticleSection
          id="documented"
          title={t("documented.title")}
          intro={t("documented.intro")}
        >
          <ArticleH3>{t("documented.yesTitle")}</ArticleH3>
          <ArticleList
            items={DOCUMENTED.map((key) => t(`documented.yes.${key}`))}
          />
          <ArticleH3>{t("documented.noTitle")}</ArticleH3>
          <ArticleList
            items={UNDOCUMENTED.map((key) => t(`documented.no.${key}`))}
          />
        </ArticleSection>

        <ArticleSection
          id="format"
          title={t("format.title")}
          intro={t("format.intro")}
        >
          <ArticleP>
            {t("format.inputLabel", { input: t("format.input") })}
          </ArticleP>
          <CodeStep
            label={t("format.codeMessages")}
            code={MESSAGES_JSON}
            language="json"
            filename="messages.json"
          />
          <ArticleP>{t("format.messagesNote")}</ArticleP>
          <CodeStep
            label={t("format.codeRendered")}
            code={RENDERED_THINKING}
            language="text"
            filename="prompt.txt"
          />
          <CodeStep
            label={t("format.codeRenderedNoThink")}
            code={RENDERED_NO_THINKING}
            language="text"
            filename="prompt.txt"
          />
          <ArticleList
            items={[
              t("format.prefix"),
              t("format.roles"),
              t("format.think"),
              t("format.same"),
            ]}
          />
          <ArticleP>{t("format.noOutput")}</ArticleP>
        </ArticleSection>

        <ArticleSection
          id="choose"
          title={t("choose.title")}
          intro={t("choose.intro")}
        >
          <ArticleList items={CRITERIA.map((key) => t(`choose.${key}`))} />
        </ArticleSection>

        <ArticleSection
          id="next"
          title={t("next.title")}
          intro={t("next.intro")}
        >
          <Div className="flex flex-col">
            <CardLink
              href={`/${locale}/story/blog/abliterated-model-gguf-guide`}
              label={t("next.gguf")}
            />
            <CardLink
              href={`/${locale}/story/blog/uncensored-models-in-ollama`}
              label={t("next.ollama")}
            />
            <CardLink
              href={`/${locale}/story/blog/abliterated-vs-uncensored-models`}
              label={t("next.methods")}
            />
            <CardLink
              href={`/${locale}/story/abliterated-ai-chat`}
              label={t("next.hosted")}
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
        </ArticleSection>

        <ArticleSection
          id="sources"
          title={t("sources.title")}
          intro={t("sources.intro", { checked })}
        >
          <ArticleList
            items={SOURCE_KEYS.map((key) => (
              <ExternalLink
                key={key}
                href={SOURCES[key]}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={LINK_CLASS}
              >
                {t(`sources.${key}`)}
              </ExternalLink>
            ))}
          />
        </ArticleSection>

        <ArticleEnd
          post={{ slug: SLUG, locale }}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle", { appName })}
          actions={
            <>
              <Cta
                href={
                  hosted?.chatHref ?? `/${locale}/story/abliterated-ai-chat`
                }
                label={t("cta.start")}
                icon={MessageSquare}
              />
              <Cta
                href={successor?.modelPath ?? `/${locale}/models`}
                label={
                  successor === null
                    ? t("cta.models")
                    : t("cta.successor", { successor: successor.name })
                }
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

export default async function GlmFlashHereticGuidePostPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
