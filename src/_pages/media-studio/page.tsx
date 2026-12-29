export const dynamic = "force-dynamic";

import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";
import {
  studioData,
  studioHubModels,
  type StudioKindSummary,
  type StudioPageData,
} from "next-vibe/agent/media/media-studio/studio-data";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import type { JSX } from "react";

import { StudioHub } from "./hub-client";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({
  params,
}: Props): Promise<ReturnType<typeof metadataGenerator>> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return metadataGenerator(locale, {
    path: "media-studio",
    title: t("hub.metaTitle"),
    description: t("hub.metaDescription"),
    category: t("meta.category"),
    imageAlt: t("studio"),
    keywords: [t("hub.keywords")],
  });
}

export type StudioHubData = Omit<
  StudioPageData,
  "models" | "upscaler" | "defaults" | "modelRequests"
> & {
  summaries: StudioKindSummary[];
};

export async function tanstackLoader({
  params,
}: Props): Promise<StudioHubData> {
  const { locale } = await params;
  const data = await studioData(locale);
  const { summaries, commercialUse } = await studioHubModels(data.user, locale);
  return {
    user: data.user,
    locale: data.locale,
    platform: data.platform,
    history: data.history,
    crawlerDocument: data.crawlerDocument,
    summaries,
    commercialUse,
  };
}

export function TanstackPage(data: StudioHubData): JSX.Element {
  return <StudioHub {...data} />;
}

export default async function StudioPage(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
