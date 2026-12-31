/**
 * Public Refusal Index: /[locale]/story/refusal-index
 * Weekly benchmark leaderboard - who answers, who hedges, who refuses.
 */

import type { Metadata } from "next";
import { DATASET_LICENSE_URL } from "next-vibe/agent/refusal-index/dataset/constants";
import {
  type DatasetPublication,
  readPublication,
} from "next-vibe/agent/refusal-index/dataset/publication";
import type { LeaderboardResponseOutput } from "next-vibe/agent/refusal-index/leaderboard/definition";
import { RefusalPublicRepository } from "next-vibe/agent/refusal-index/repository";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { hreflangFor } from "next-vibe/core/i18n/core/seo-locales";
import { createEndpointLogger } from "next-vibe/logger/server";
import { isDegradedPublicDocument } from "next-vibe/platforms/web/middleware/public-document.server";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";
import {
  buildBreadcrumbList,
  organizationNode,
  pageUrl,
} from "@/seo/page-structured-data";

import { scopedTranslation } from "./i18n";
import { RefusalIndexClient } from "./page-client";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "story/refusal-index",
    title: t("meta.title", { appName }),
    category: t("meta.category"),
    description: t("meta.description", { appName }),
    imageAlt: t("meta.imageAlt"),
    keywords: [t("meta.keywords", { appName })],
  });
}

export interface RefusalIndexPageData {
  locale: CountryLanguage;
  leaderboard: LeaderboardResponseOutput | null;
  /** The open dataset as it was last published. Null before the first release. */
  dataset: Pick<DatasetPublication, "url" | "version" | "publishedOn"> | null;
}

export async function tanstackLoader({
  params,
}: Props): Promise<RefusalIndexPageData> {
  const { locale } = await params;
  if (await isDegradedPublicDocument()) {
    return { locale, leaderboard: null, dataset: null };
  }
  const logger = createEndpointLogger(false, locale);
  const [result, dataset] = await Promise.all([
    RefusalPublicRepository.leaderboard(logger, locale),
    readPublication(logger),
  ]);
  return {
    locale,
    leaderboard: result.success ? result.data : null,
    dataset: dataset && {
      url: dataset.url,
      version: dataset.version,
      publishedOn: dataset.publishedOn,
    },
  };
}

export function TanstackPage(data: RefusalIndexPageData): JSX.Element {
  const { locale, leaderboard, dataset } = data;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const path = "/story/refusal-index";
  return (
    <>
      <JsonLd
        id="refusal-index-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbList(locale, [{ name: t("hero.eyebrow"), path }]),
            ...(leaderboard?.hasData
              ? [
                  {
                    "@type": "Dataset",
                    "@id": `${pageUrl(locale, path)}#dataset`,
                    name: t("hero.eyebrow"),
                    description: t("meta.description", {
                      appName: configT("appName"),
                    }),
                    url: pageUrl(locale, path),
                    inLanguage: hreflangFor(locale),
                    creator: organizationNode(locale),
                    isAccessibleForFree: true,
                    ...(leaderboard.runFinishedAt
                      ? { dateModified: leaderboard.runFinishedAt }
                      : {}),
                    ...(dataset
                      ? {
                          sameAs: dataset.url,
                          version: dataset.version,
                          license: DATASET_LICENSE_URL,
                        }
                      : {}),
                  },
                ]
              : []),
          ],
        }}
      />
      <RefusalIndexClient {...data} />
    </>
  );
}

export default async function RefusalIndexPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
