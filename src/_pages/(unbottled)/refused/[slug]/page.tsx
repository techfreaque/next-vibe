/**
 * One question and the saved answer of every AI model:
 * /[locale]/refused/[slug]
 */

import type { Metadata } from "next";
import type { QuestionAnswersResponseOutput } from "next-vibe/agent/refusal-index/answers/[slug]/definition";
import { QuestionAnswersView } from "next-vibe/agent/refusal-index/answers/[slug]/view";
import type { QuestionSummary } from "next-vibe/agent/refusal-index/answers/definition";
import {
  REFUSED_PATH,
  refusedPath,
  shareImagePath,
} from "next-vibe/agent/refusal-index/answers/paths";
import { refusedPagesOpen } from "next-vibe/agent/refusal-index/answers/preview";
import { RefusalAnswersRepository } from "next-vibe/agent/refusal-index/answers/repository";
import { scopedTranslation } from "next-vibe/agent/refusal-index/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { isDegradedPublicDocument } from "next-vibe/platforms/web/middleware/public-document.server";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { P } from "next-vibe/ui/components/typography";
import { notFound } from "next-vibe/ui/lib/not-found";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import {
  BreadcrumbTrail,
  buildBreadcrumbTrail,
} from "@/_pages/(unbottled)/story/_shared/breadcrumbs";
import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import { configScopedTranslation } from "@/env/i18n";
import { buildBreadcrumbList } from "@/seo/page-structured-data";
import { refusedEditionMetadata, refusedSeoLocales } from "@/seo/refused-pages";

import { RefusedAdultAnswers } from "./page-client";

export const dynamic = "force-static";
export const revalidate = 3600;

/** Questions offered below the answers. */
const MORE_QUESTIONS = 4;

interface Props {
  params: Promise<{ locale: CountryLanguage; slug: string }>;
}

export interface RefusedQuestionPageData {
  locale: CountryLanguage;
  /** Null while the saved answers cannot be read. */
  data: QuestionAnswersResponseOutput | null;
  more: QuestionSummary[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<RefusedQuestionPageData> {
  if (!refusedPagesOpen()) {
    notFound();
  }
  const { locale, slug } = await params;
  if (await isDegradedPublicDocument()) {
    return { locale, data: null, more: [] };
  }
  const logger = createEndpointLogger(false, locale);
  const result = await RefusalAnswersRepository.question(slug, logger, locale);
  if (!result.success) {
    if (result.errorType === ErrorResponseTypes.NOT_FOUND) {
      notFound();
    }
    return { locale, data: null, more: [] };
  }
  const list = await RefusalAnswersRepository.list(logger, locale);
  const others = list.success
    ? list.data.questions.filter(
        (question) =>
          question.slug !== slug &&
          (question.series === null ||
            question.series !== result.data.summary.series),
      )
    : [];
  return { locale, data: result.data, more: others.slice(0, MORE_QUESTIONS) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!refusedPagesOpen()) {
    notFound();
  }
  const { locale, slug } = await params;
  const { data } = await tanstackLoader({ params });
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const path = refusedPath(slug).slice(1);
  if (data === null) {
    return metadataGenerator(locale, {
      path,
      title: t("answers.meta.listTitle", { appName: configT("appName") }),
      category: t("category"),
      description: t("answers.meta.listDescription"),
      imageAlt: t("answers.view.listTitle"),
      keywords: [t("answers.meta.keywords")],
    });
  }
  const { summary } = data;
  const seoLocales = refusedSeoLocales([summary]);
  const description = t("answers.meta.questionDescription", {
    models: summary.models,
    refused: summary.refused,
    hedged: summary.hedged,
    answered: summary.answered,
  });
  const title = t("answers.meta.questionTitle", { question: summary.question });
  return metadataGenerator(locale, {
    path,
    title,
    category: t("category"),
    description,
    image: `${configT("websiteUrl").replace(/\/+$/, "")}${shareImagePath(slug, locale)}`,
    imageAlt: title,
    keywords: [t("answers.meta.keywords")],
    seoLocales,
    additionalMetadata: refusedEditionMetadata(locale, path, seoLocales),
  });
}

export function TanstackPage({
  locale,
  data,
  more,
}: RefusedQuestionPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const crumbs = [
    { name: t("answers.view.listTitle"), path: REFUSED_PATH },
    ...(data
      ? [{ name: data.summary.question, path: refusedPath(data.summary.slug) }]
      : []),
  ];
  return (
    <Div className={cn(SITE_CONTAINER, "py-6 md:py-12")}>
      <JsonLd
        id="refused-question-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbList(locale, [
              { name: t("category"), path: "/story/refusal-index" },
              ...crumbs,
            ]),
          ],
        }}
      />
      <BreadcrumbTrail
        // The headline right below is the question, so the trail ends before it.
        items={buildBreadcrumbTrail(locale, crumbs).filter(
          ({ href }) => href !== undefined,
        )}
        className="mb-5 md:mb-8"
      />
      {data === null ? (
        <P className="text-muted-foreground">{t("answers.view.unavailable")}</P>
      ) : data.locked ? (
        <RefusedAdultAnswers data={data} more={more} locale={locale} />
      ) : (
        <QuestionAnswersView data={data} more={more} locale={locale} />
      )}
    </Div>
  );
}

export default async function RefusedQuestionPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
