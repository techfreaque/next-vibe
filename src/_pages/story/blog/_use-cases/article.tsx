import type { Metadata } from "next";
import { modelCopy } from "next-vibe/agent/models/public-catalog/model-copy";
import { formatNumber } from "next-vibe/agent/models/public-catalog/model-format";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/icons/Image";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Video } from "next-vibe/ui/components/icons/Video";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { buildFaqStructuredData } from "@/_pages/_components/faq-structured-data";

import {
  ArticleBody,
  ArticleEnd,
  ArticleH3,
  ArticleHeader,
  ArticleLead,
  ArticleP,
  ArticleSection,
} from "../../_shared/article";
import { CardLink, Cta, Step, StepList } from "../../_shared/marketing";
import { blogPostCategoryTitle } from "../posts-cards";
import {
  CHAT_PICKS,
  subjectModelName,
  USE_CASE_SLUGS,
  type UseCase,
} from "./catalog";
import { buildUseCaseParams, getUseCaseSummary } from "./copy";
import { scopedTranslation } from "./i18n";
import type { UseCasePageData, UseCaseProps } from "./loader";

const STEPS = ["prepare", "prompt", "check"] as const;
const MODEL_ICONS = { chat: MessageSquare, image: Image, video: Video };

type InArticleLinkKey =
  | "vsVenice"
  | "comparePlatforms"
  | "modelsCatalog"
  | "janitorAlternatives"
  | "vsJanitor"
  | "skillsDirectory"
  | "storyWriter"
  | "imageGenerator"
  | "createImage"
  | "uncensoredHub"
  | "leaderboardGuide"
  | "wanGuide"
  | "seedanceGuide"
  | "createVideo"
  | "roleplayGuide"
  | "spicychatGuide"
  | "noSignUpGuide"
  | "uncensoredApi"
  | "securityPage"
  | "selfHostPage";

const IN_ARTICLE_LINKS: Partial<
  Record<UseCase, readonly { path: string; key: InArticleLinkKey }[]>
> = {
  myUncensored: [
    { path: "/story/blog/ai-roleplay-without-filter", key: "roleplayGuide" },
    { path: "/story/blog/ai-chat-no-sign-up", key: "noSignUpGuide" },
  ],
  openUncensored: [
    { path: "/story/blog/uncensored-llm-api", key: "uncensoredApi" },
    { path: "/models", key: "modelsCatalog" },
  ],
  assistant: [
    { path: "/story/uncensored-ai#try-uncensored-chat", key: "uncensoredHub" },
  ],
  uncensoredChat: [
    { path: "/story/uncensored-ai#try-uncensored-chat", key: "uncensoredHub" },
    { path: "/story/compare/uncensored-ai-platforms", key: "comparePlatforms" },
    { path: "/story/blog/ai-chat-no-sign-up", key: "noSignUpGuide" },
    { path: "/story/blog/uncensored-llm-leaderboard", key: "leaderboardGuide" },
  ],
  mobileApps: [
    { path: "/story/uncensored-ai", key: "uncensoredHub" },
    { path: "/story/blog/ai-chat-no-sign-up", key: "noSignUpGuide" },
    { path: "/skills", key: "skillsDirectory" },
  ],
  privateAi: [
    { path: "/story/security", key: "securityPage" },
    { path: "/story/self-host", key: "selfHostPage" },
    { path: "/story/blog/ai-chat-no-sign-up", key: "noSignUpGuide" },
  ],
  unrestricted: [
    { path: "/story/uncensored-ai", key: "uncensoredHub" },
    { path: "/story/compare/uncensored-ai-platforms", key: "comparePlatforms" },
    { path: "/story/blog/uncensored-llm-leaderboard", key: "leaderboardGuide" },
  ],
  wan30: [
    { path: "/story/blog/wan-video-model-guide", key: "wanGuide" },
    { path: "/story/blog/seedance-2-5-uncensored", key: "seedanceGuide" },
    { path: "/media-studio/video", key: "createVideo" },
  ],
  nsfwLlm: [
    { path: "/story/blog/ai-roleplay-without-filter", key: "roleplayGuide" },
    { path: "/story/blog/spicychat-alternatives", key: "spicychatGuide" },
    { path: "/skills", key: "skillsDirectory" },
  ],
  veniceVsOpenrouter: [
    { path: "/story/compare/unbottled-vs-venice", key: "vsVenice" },
    { path: "/story/compare/uncensored-ai-platforms", key: "comparePlatforms" },
    { path: "/models", key: "modelsCatalog" },
  ],
  kindroid: [
    { path: "/story/blog/janitor-ai-alternatives", key: "janitorAlternatives" },
    { path: "/story/compare/unbottled-vs-janitor-ai", key: "vsJanitor" },
    { path: "/skills", key: "skillsDirectory" },
  ],
  novelai: [
    { path: "/story/blog/uncensored-ai-writer", key: "storyWriter" },
    {
      path: "/story/blog/uncensored-ai-image-generator",
      key: "imageGenerator",
    },
    { path: "/media-studio/image", key: "createImage" },
  ],
};

const PRODUCT_SOURCES: Partial<
  Record<UseCase, { name: string; href: string }>
> = {
  myUncensored: { name: "My Uncensored", href: "https://myuncensored.ai/" },
  openUncensored: {
    name: "OpenUncensored",
    href: "https://openuncensored.com/docs",
  },
};

export async function buildUseCaseMetadata(
  subject: UseCase,
  { params }: UseCaseProps,
): Promise<Metadata> {
  const { locale } = await params;
  const { title, excerpt } = getUseCaseSummary(subject, locale);
  return metadataGenerator(locale, {
    path: `story/blog/${USE_CASE_SLUGS[subject]}`,
    title,
    description: excerpt,
    category: blogPostCategoryTitle(USE_CASE_SLUGS[subject], locale),
    imageAlt: title,
    keywords: [],
  });
}

export function UseCaseArticle({
  subject,
  locale,
  models,
  promptModel,
}: UseCasePageData & { subject: UseCase }): JSX.Element {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { title, excerpt, readTime } = getUseCaseSummary(subject, locale);
  const post = { slug: USE_CASE_SLUGS[subject], locale };
  const back = { href: `/${locale}/story/blog`, label: t("common.back") };
  const primary = models[0];
  const liveChat =
    subject === "coding" || subject === "text" ? primary : undefined;
  const params = {
    ...buildUseCaseParams(subject, locale),
    showcaseCount: formatNumber(models.length, locale),
    model: liveChat?.name ?? subjectModelName(subject),
    modelId: liveChat?.id ?? CHAT_PICKS[subject][0],
  };
  const question = t(`posts.${subject}.question`, params);
  const source = PRODUCT_SOURCES[subject];
  const answer = t(`posts.${subject}.answer`, params);

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        post={post}
        title={title}
        subtitle={excerpt}
        readTime={readTime}
      />
      <ArticleBody>
        <ArticleLead>{t(`posts.${subject}.lead`, params)}</ArticleLead>

        {source !== undefined && (
          <ArticleP>
            <ExternalLink
              href={source.href}
              className="text-primary underline underline-offset-4"
            >
              {t("common.productSource", { product: source.name })}
            </ExternalLink>
          </ArticleP>
        )}

        {models.length > 0 && (
          <ArticleSection
            id="models"
            title={t("common.modelsTitle", {
              count: formatNumber(models.length, locale),
            })}
          >
            <Div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {models.map((model) => (
                <Div
                  key={model.id}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4"
                >
                  <ArticleH3>
                    <Link
                      href={model.pageHref}
                      className="underline-offset-4 hover:underline"
                    >
                      {model.name}
                    </Link>
                  </ArticleH3>
                  <ArticleP>{model.tier}</ArticleP>
                  {model.price !== null && (
                    <ArticleP>
                      {t(`common.price.${model.kind}`, { price: model.price })}
                    </ArticleP>
                  )}
                  <CardLink
                    href={model.href}
                    label={t(`common.action.${model.kind}`, {
                      model: model.name,
                    })}
                  />
                </Div>
              ))}
            </Div>
          </ArticleSection>
        )}

        <ArticleSection
          id="workflow"
          title={t(`posts.${subject}.workflowTitle`)}
        >
          <StepList>
            {STEPS.map((step, index) => (
              <Step
                key={step}
                number={index + 1}
                title={t(`common.step.${step}`)}
                description={t(`posts.${subject}.${step}`, params)}
              />
            ))}
          </StepList>
        </ArticleSection>

        <ArticleSection id="faq" title={question}>
          <JsonLd
            id="faq-structured-data"
            data={buildFaqStructuredData([{ question, answer }])}
          />
          <ArticleP>{answer}</ArticleP>
          <Div className="flex flex-wrap gap-3">
            <CardLink
              href={`/${locale}/story/blog/best-uncensored-llm`}
              label={t("common.bestLink")}
            />
            {(IN_ARTICLE_LINKS[subject] ?? []).map((item) => (
              <CardLink
                key={item.path}
                href={`/${locale}${item.path}`}
                label={t(`common.links.${item.key}`)}
              />
            ))}
          </Div>
        </ArticleSection>

        <ArticleEnd
          back={back}
          post={post}
          title={t("common.tryTitle")}
          actions={
            <>
              {primary !== undefined && (
                <Cta
                  href={primary.href}
                  icon={MODEL_ICONS[primary.kind]}
                  label={t(`common.action.${primary.kind}`, {
                    model: primary.name,
                  })}
                />
              )}
              {subject === "assistant" && (
                <Cta
                  href={`/${locale}/skills`}
                  icon={MessageSquare}
                  label={t("common.browseSkills")}
                  variant="secondary"
                />
              )}
              {promptModel !== undefined && (
                <Cta
                  href={promptModel.href}
                  icon={MessageSquare}
                  label={t("common.draftPrompt", { model: promptModel.name })}
                  variant="secondary"
                />
              )}
              {primary === undefined && promptModel === undefined && (
                <Cta
                  href={`/${locale}/models`}
                  icon={MessageSquare}
                  label={t("common.browseModels")}
                />
              )}
            </>
          }
        />
      </ArticleBody>
    </Div>
  );
}
