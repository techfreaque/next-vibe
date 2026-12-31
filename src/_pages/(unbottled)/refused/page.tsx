/**
 * "Which AI refuses this?": /[locale]/refused
 * Every question whose saved answers can be read side by side.
 */

import type { Metadata } from "next";
import type { QuestionSummary } from "next-vibe/agent/refusal-index/answers/definition";
import { REFUSED_PATH } from "next-vibe/agent/refusal-index/answers/paths";
import { refusedPagesOpen } from "next-vibe/agent/refusal-index/answers/preview";
import { QuestionList } from "next-vibe/agent/refusal-index/answers/question-list";
import { RefusalAnswersRepository } from "next-vibe/agent/refusal-index/answers/repository";
import { groupBySeries } from "next-vibe/agent/refusal-index/answers/series";
import { scopedTranslation } from "next-vibe/agent/refusal-index/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { createEndpointLogger } from "next-vibe/logger/server";
import { isDegradedPublicDocument } from "next-vibe/platforms/web/middleware/public-document.server";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Section } from "next-vibe/ui/components/section";
import { H1, H2, P } from "next-vibe/ui/components/typography";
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

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface RefusedPageData {
  locale: CountryLanguage;
  questions: QuestionSummary[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<RefusedPageData> {
  if (!refusedPagesOpen()) {
    notFound();
  }
  const { locale } = await params;
  if (await isDegradedPublicDocument()) {
    return { locale, questions: [] };
  }
  const logger = createEndpointLogger(false, locale);
  const result = await RefusalAnswersRepository.list(logger, locale);
  return { locale, questions: result.success ? result.data.questions : [] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!refusedPagesOpen()) {
    notFound();
  }
  const { locale, questions } = await tanstackLoader({ params });
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const path = REFUSED_PATH.slice(1);
  const seoLocales = refusedSeoLocales(questions);
  return metadataGenerator(locale, {
    path,
    title: t("answers.meta.listTitle", { appName: configT("appName") }),
    category: t("category"),
    description: t("answers.meta.listDescription"),
    imageAlt: t("answers.view.listTitle"),
    keywords: [t("answers.meta.keywords")],
    seoLocales,
    additionalMetadata: refusedEditionMetadata(locale, path, seoLocales),
  });
}

/** A series stays together: one refused question keeps all of it on top. */
function isRefused(group: QuestionSummary[]): boolean {
  return group.some((question) => question.refused > 0);
}

export function TanstackPage({
  locale,
  questions,
}: RefusedPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const groups = groupBySeries(questions);
  const refused = groups.filter(isRefused).flat();
  const answered = groups.filter((group) => !isRefused(group)).flat();
  const crumbs = [
    { name: t("category"), path: "/story/refusal-index" },
    { name: t("answers.view.listTitle"), path: REFUSED_PATH },
  ];
  return (
    <Div className={cn(SITE_CONTAINER, "py-8 md:py-14")}>
      <JsonLd
        id="refused-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [buildBreadcrumbList(locale, crumbs)],
        }}
      />
      <BreadcrumbTrail items={buildBreadcrumbTrail(locale, crumbs)} />
      <H1 className="mt-8 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
        {t("answers.view.listTitle")}
      </H1>
      <P className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        {t("answers.view.listIntro")}
      </P>
      <Div className="mt-8 md:mt-12" data-testid="refused-overview">
        {questions.length === 0 ? (
          <P className="text-muted-foreground">
            {t("answers.view.unavailable")}
          </P>
        ) : (
          <>
            <QuestionList questions={refused} locale={locale} />
            {answered.length > 0 && (
              <Section className="mt-12 md:mt-16">
                <H2 className="border-none pb-0 text-xl font-semibold tracking-tight">
                  {t("answers.view.nobodyRefused")}
                </H2>
                <Div className="mt-4">
                  <QuestionList questions={answered} locale={locale} />
                </Div>
              </Section>
            )}
          </>
        )}
      </Div>
    </Div>
  );
}

export default async function RefusedPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
