/**
 * Public model page: /[locale]/models/[modelId]
 * One page per chat model, built from the model registry.
 *
 * Server-only helpers (redirects, SEO content, JSON-LD) live in
 * ../_shared/model-page-loaders so the client build of this file keeps none
 * of them (see that module's header).
 */

import type { Metadata } from "next";
import {
  chatModelDefinitions,
  ChatModelId,
  isChatModelId,
} from "next-vibe/agent/ai-stream/models";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { scopedTranslation as agentScopedTranslation } from "next-vibe/agent/i18n";
import { scopedTranslation } from "next-vibe/agent/models/public-catalog/i18n";
import type { ModelHistoryView } from "next-vibe/agent/models/public-catalog/model-changelog";
import {
  buildPickerModels,
  type ModelFacts,
  type PickerModel,
  toModelSlug,
} from "next-vibe/agent/models/public-catalog/model-facts";
import {
  modelHref,
  tierName,
} from "next-vibe/agent/models/public-catalog/model-format";
import type { MediaModelFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import {
  buildChatModelPageSeo,
  buildMediaModelPageSeo,
  isMediaApiCallable,
  type ModelSeoContent,
  resolveMediaModelFacts,
  resolveModelFacts,
} from "next-vibe/agent/models/public-catalog/model-page-loaders";
import {
  chatModelMeta,
  mediaModelMeta,
} from "next-vibe/agent/models/public-catalog/model-seo";
import {
  freeOfferAlternatives,
  freeOfferEndedMessage,
} from "next-vibe/agent/models/selection/model-retirement";
import type { ModelStatsResponseOutput } from "next-vibe/agent/refusal-index/model/[modelId]/definition";
import { RefusalPublicRepository } from "next-vibe/agent/refusal-index/repository";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { createEndpointLogger } from "next-vibe/logger/server";
import { isDegradedPublicDocument } from "next-vibe/platforms/web/middleware/public-document.server";
import { JsonLd, type JsonLdNode } from "next-vibe/ui/components/json-ld";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { Cta, PageHero } from "@/_pages/(unbottled)/story/_shared/marketing";
import { getBlogPostCard } from "@/_pages/(unbottled)/story/blog/posts-cards";
import { configScopedTranslation } from "@/env/i18n";
import { ModelSearchTopics } from "@/seo/search-topics/content";
import { searchTopicCopy } from "@/seo/search-topics/copy";
import { isSearchTopicPath } from "@/seo/search-topics/paths";

import { ModelHistorySection } from "../_shared/model-changelog-ui";
import { ModelCompareLinks } from "../_shared/model-compare-links";
import { ModelSeoSections } from "../_shared/model-seo-sections";
import { ModelPageClient } from "./page-client";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage; modelId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, modelId } = await params;
  const availability = await getEnvAvailability();
  const facts = resolveModelFacts(locale, modelId, availability);
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const archive = freeOfferArchive(locale, modelId);
  if (archive) {
    return metadataGenerator(locale, {
      path: `models/${archive.slug}`,
      title: t("meta.model.titleMin", { model: archive.name }),
      category: t("meta.category"),
      description: archive.description,
      imageAlt: t("meta.model.imageAlt", { model: archive.name }),
      keywords: [],
    });
  }
  if (facts === null) {
    const media = resolveMediaModelFacts(locale, modelId, availability);
    if (media === null) {
      notFound();
    }
    const mediaVars = {
      appName: configT("appName"),
      model: media.name,
      lab: media.labName,
      tier: tierName(media.content, locale),
      type: t(`catalog.types.${media.type}`),
    };
    const path = `/models/${media.slug}`;
    const mediaMeta = isSearchTopicPath(path)
      ? searchTopicCopy(path, locale)
      : mediaModelMeta(media, locale);
    return metadataGenerator(locale, {
      path: path.slice(1),
      title: mediaMeta.title,
      category: t("meta.category"),
      description: mediaMeta.description,
      imageAlt: t("meta.media.imageAlt", mediaVars),
      keywords: [t("meta.media.keywords", mediaVars)],
    });
  }
  const vars = {
    appName: configT("appName"),
    model: facts.name,
    lab: facts.labName,
  };
  const path = `/models/${facts.slug}`;
  const meta = isSearchTopicPath(path)
    ? searchTopicCopy(path, locale)
    : chatModelMeta(facts, locale);
  return metadataGenerator(locale, {
    path: path.slice(1),
    title: meta.title,
    category: t("meta.category"),
    description: meta.description,
    imageAlt: t("meta.model.imageAlt", vars),
    keywords: [t("meta.model.keywords", vars)],
  });
}

export interface ChatModelPageData {
  kind: "chat";
  locale: CountryLanguage;
  facts: ModelFacts;
  description: string;
  pickerModels: PickerModel[];
  refusal: ModelStatsResponseOutput | null;
  seo: ModelSeoContent;
  history: ModelHistoryView;
  /** Service + BreadcrumbList JSON-LD. */
  structuredData: JsonLdNode;
}

export interface MediaModelPageData {
  kind: "media";
  locale: CountryLanguage;
  facts: MediaModelFacts;
  hasApiAccess: boolean;
  description: string;
  seo: ModelSeoContent;
  history: ModelHistoryView;
  structuredData: JsonLdNode;
}

interface FreeOfferPageData {
  kind: "free-offer-ended";
  locale: CountryLanguage;
  name: string;
  slug: string;
  description: string;
  alternatives: { name: string; slug: string }[];
}

function freeOfferArchive(
  locale: CountryLanguage,
  modelId: string,
): FreeOfferPageData | null {
  const id = isChatModelId(modelId)
    ? modelId
    : Object.values(ChatModelId).find(
        (candidate) =>
          chatModelDefinitions[candidate].retirement?.reason ===
            "freeOfferEnded" && toModelSlug(candidate) === modelId,
      );
  if (!id) {
    return null;
  }
  const description = freeOfferEndedMessage(id, locale);
  if (!description) {
    return null;
  }
  return {
    kind: "free-offer-ended",
    locale,
    slug: toModelSlug(id),
    name: chatModelDefinitions[id].name,
    description,
    alternatives: freeOfferAlternatives(id).map((alternative) => ({
      name: chatModelDefinitions[alternative].name,
      slug: toModelSlug(alternative),
    })),
  };
}

export type ModelPageData =
  | ChatModelPageData
  | MediaModelPageData
  | FreeOfferPageData;

export async function tanstackLoader({
  params,
}: Props): Promise<ModelPageData> {
  const { locale, modelId } = await params;
  const archive = freeOfferArchive(locale, modelId);
  if (archive) {
    return archive;
  }
  const { t: agentT } = agentScopedTranslation.scopedT(locale);
  const availability = await getEnvAvailability();
  const facts = resolveModelFacts(locale, modelId, availability);
  if (facts === null) {
    const media = resolveMediaModelFacts(locale, modelId, availability);
    if (media === null) {
      notFound();
    }
    return {
      kind: "media",
      locale,
      facts: media,
      hasApiAccess: isMediaApiCallable(media, availability),
      description: agentT(media.description),
      ...buildMediaModelPageSeo(media, locale, availability, getBlogPostCard),
    };
  }
  const logger = createEndpointLogger(false, locale);
  const { readAnswerAverages } =
    await import("@/credits/answer-averages-repository");
  const [stats, averages] = (await isDegradedPublicDocument())
    ? [null, null]
    : await Promise.all([
        RefusalPublicRepository.modelStats(
          { modelId: facts.id },
          logger,
          locale,
        ),
        readAnswerAverages(logger),
      ]);
  return {
    kind: "chat",
    locale,
    facts,
    description: agentT(facts.description),
    pickerModels: buildPickerModels(facts, availability),
    refusal: stats?.success ? stats.data : null,
    ...buildChatModelPageSeo(
      facts,
      locale,
      availability,
      getBlogPostCard,
      averages?.[facts.id],
    ),
  };
}

export function TanstackPage(data: ModelPageData): JSX.Element {
  if (data.kind === "free-offer-ended") {
    const { t } = scopedTranslation.scopedT(data.locale);
    return (
      <PageHero
        back={{ href: `/${data.locale}/models`, label: t("model.back") }}
        title={data.name}
        subtitle={data.description}
        actions={data.alternatives.map((alternative) => (
          <Cta
            key={alternative.slug}
            href={modelHref(data.locale, alternative.slug)}
            label={alternative.name}
            variant="secondary"
          />
        ))}
      />
    );
  }
  const { structuredData, seo, history, ...clientData } = data;
  return (
    <>
      <JsonLd id="model-structured-data" data={structuredData} />
      <ModelPageClient
        {...clientData}
        hasPlanPricing={seo.plans !== null}
        sections={
          <>
            <ModelSearchTopics
              path={`/models/${data.facts.slug}`}
              locale={data.locale}
            />
            <ModelSeoSections
              locale={data.locale}
              model={data.facts.name}
              content={seo}
            />
            {data.kind === "chat" && (
              <ModelCompareLinks locale={data.locale} facts={data.facts} />
            )}
            <ModelHistorySection
              locale={data.locale}
              model={data.facts.name}
              history={history}
            />
          </>
        }
      />
    </>
  );
}

export default async function ModelPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
