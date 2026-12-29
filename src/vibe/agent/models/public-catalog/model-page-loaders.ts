/**
 * Server-side helpers for the /models page loaders and metadata: alias and
 * unavailable-model redirects, URL resolution and the SEO content each page
 * gets. Kept out of the page.tsx files on purpose: the TanStack client build
 * strips only the exported loader/metadata functions from a page and keeps
 * every import a remaining local helper references, so a redirect helper
 * living in page.tsx would pull the server-only redirect module (and the
 * blog/products registries) into the browser bundle.
 */

import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { JsonLdNode } from "next-vibe/ui/components/json-ld";
import { permanentRedirect } from "next-vibe/ui/lib/redirect";

import type { AnswerAverages } from "@/credits/answer-averages";
import type { BlogPostSlug } from "@/seo/blog-posts";
import type { FaqItem } from "@/seo/faq-structured-data";
import {
  resolveV1ImageModel,
  resolveV1MusicModel,
  resolveV1SpeechVoice,
  resolveV1TranscriptionModel,
  resolveV1VideoModel,
} from "@/v1/shared/media-models";

import { scopedTranslation } from "./i18n";
import {
  buildModelHistoryView,
  type ModelHistoryView,
} from "./model-changelog";
import {
  compareFaq,
  type CompareLink,
  compareReadMore,
  type CompareVerdict,
  compareVerdict,
  moreComparisons,
} from "./model-compare";
import {
  canonicalComparisonPath,
  findPublicModelId,
  findRetiredModelId,
  getModelFacts,
  type ModelFacts,
  resolveSuccessor,
  suggestComparisons,
} from "./model-facts";
import { mediaUnitText } from "./model-format";
import {
  findMediaFacts,
  type MediaModelFacts,
  type MediaType,
} from "./model-media-facts";
import {
  type BestForContent,
  bestForContent,
  chatModelBlogSlugs,
  chatModelFaq,
  chatModelLanding,
  chatModelMeta,
  chatPlanPricing,
  findRelatedMediaModels,
  findRelatedModels,
  mediaBestForContent,
  mediaModelBlogSlugs,
  mediaModelFaq,
  mediaModelMeta,
  mediaPlanPricing,
  type ModelLandingKey,
  type NearestRow,
  nearestRows,
  type PlanPricing,
  type RelatedModel,
} from "./model-seo";
import {
  buildChatModelStructuredData,
  buildCompareStructuredData,
  buildMediaModelStructuredData,
} from "./model-structured-data";

/**
 * Facts for an available chat model. A known model whose providers have no
 * API key configured here 308s to its available successor; without one the
 * caller falls through to the media lookup and then 404s.
 */
export function resolveModelFacts(
  locale: CountryLanguage,
  modelId: string,
  availability: AgentEnvAvailability,
): ModelFacts | null {
  const id = findPublicModelId(modelId);
  if (id === null) {
    const retired = findRetiredModelId(modelId);
    const successor =
      retired === null ? null : resolveSuccessor(retired, availability);
    if (successor !== null) {
      permanentRedirect(`/${locale}/models/${successor.slug}`);
    }
    return null;
  }
  const facts = getModelFacts(id, availability);
  const target = facts ?? resolveSuccessor(id, availability);
  if (target !== null && target.slug !== modelId) {
    permanentRedirect(`/${locale}/models/${target.slug}`);
  }
  return facts;
}

export function resolveMediaModelFacts(
  locale: CountryLanguage,
  modelId: string,
  availability: AgentEnvAvailability,
): MediaModelFacts | null {
  const facts = findMediaFacts(modelId, availability);
  if (facts !== null && facts.slug !== modelId) {
    permanentRedirect(`/${locale}/models/${facts.slug}`);
  }
  return facts;
}

type MediaApiModelResolver = (
  id: string,
  user: JWTPublicPayloadType,
  availability: AgentEnvAvailability,
) => { id: string } | undefined;

const MEDIA_API_RESOLVERS: Record<MediaType, MediaApiModelResolver> = {
  image: resolveV1ImageModel,
  video: resolveV1VideoModel,
  audio: resolveV1MusicModel,
  tts: (id, user, availability) =>
    resolveV1SpeechVoice(id, undefined, user, availability),
  stt: resolveV1TranscriptionModel,
};

/** Match an exact API model for a regular customer, excluding admin routes. */
export function isMediaApiCallable(
  facts: Pick<MediaModelFacts, "type" | "modelId">,
  availability: AgentEnvAvailability,
): boolean {
  // The model resolvers only use the payload to filter role-restricted routes.
  const publicUser: JWTPublicPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000000",
    roles: [UserPermissionRole.PUBLIC],
  };
  const resolve = MEDIA_API_RESOLVERS[facts.type];
  return resolve(facts.modelId, publicUser, availability)?.id === facts.modelId;
}

/** Resolve two distinct, available models in canonical slug and pair order. */
export function resolveComparePair(
  locale: CountryLanguage,
  a: string,
  b: string,
  availability: AgentEnvAvailability,
): { left: ModelFacts; right: ModelFacts } | null {
  const left = resolveCompareModel(a, availability);
  const right = resolveCompareModel(b, availability);
  if (left === null || right === null) {
    return null;
  }
  if (left.id === right.id) {
    if (findRetiredModelId(a) !== null || findRetiredModelId(b) !== null) {
      permanentRedirect(`/${locale}/models/${left.slug}`);
    }
    return null;
  }
  const canonicalPath = canonicalComparisonPath(left, right);
  if (`/models/compare/${a}/${b}` !== canonicalPath) {
    permanentRedirect(`/${locale}${canonicalPath}`);
  }
  return { left, right };
}

function resolveCompareModel(
  segment: string,
  availability: AgentEnvAvailability,
): ModelFacts | null {
  const publicId = findPublicModelId(segment);
  if (publicId !== null) {
    return getModelFacts(publicId, availability);
  }
  const retiredId = findRetiredModelId(segment);
  const successor =
    retiredId === null ? null : resolveSuccessor(retiredId, availability);
  return successor === null ? null : getModelFacts(successor.id, availability);
}

export interface BlogLink {
  /** Locale-less path, e.g. "/story/blog/<slug>". */
  path: string;
  title: string;
  excerpt: string;
}

/** Everything the sections render, computed server-side in the page loader. */
export interface ModelSeoContent {
  bestFor: BestForContent | null;
  /** Uses per month on every plan; null for free, legacy and unpriced models. */
  plans: PlanPricing | null;
  /** The model plus its closest comparison partners; empty when none. */
  nearest: NearestRow[];
  related: RelatedModel[];
  faq: FaqItem[];
  blog: BlogLink[];
}

type BlogCardLookup = (
  slug: BlogPostSlug,
  locale: CountryLanguage,
) => BlogLink | undefined;

function blogLinks(
  slugs: readonly BlogPostSlug[],
  locale: CountryLanguage,
  getBlogPostCard: BlogCardLookup,
): BlogLink[] {
  const links: BlogLink[] = [];
  for (const slug of slugs) {
    const card = getBlogPostCard(slug, locale);
    if (card !== undefined) {
      links.push({ path: card.path, title: card.title, excerpt: card.excerpt });
    }
  }
  return links;
}

const LANDING_PATHS: Record<ModelLandingKey, string> = {
  uncensored: "/story/uncensored-ai",
  abliterated: "/story/abliterated-ai-chat",
};

/** The landing page for an uncensored model's kind, as a read-more card. */
function landingLink(
  key: ModelLandingKey | null,
  locale: CountryLanguage,
): BlogLink[] {
  if (key === null) {
    return [];
  }
  const { t } = scopedTranslation.scopedT(locale);
  return [
    {
      path: LANDING_PATHS[key],
      title: t(`readMore.landings.${key}.title`),
      excerpt: t(`readMore.landings.${key}.excerpt`),
    },
  ];
}

export interface ModelPageSeo {
  seo: ModelSeoContent;
  /** "What changed": dated changelog entries for this model. */
  history: ModelHistoryView;
  /** Service + BreadcrumbList JSON-LD. */
  structuredData: JsonLdNode;
}

export function buildChatModelPageSeo(
  facts: ModelFacts,
  locale: CountryLanguage,
  availability: AgentEnvAvailability,
  getBlogPostCard: BlogCardLookup,
  average?: number,
): ModelPageSeo {
  const related = findRelatedModels(facts, availability);
  const nearest = suggestComparisons(facts, availability).flatMap((ref) => {
    const other = getModelFacts(ref.id, availability);
    return other === null ? [] : [other];
  });
  return {
    seo: {
      bestFor: bestForContent(facts, locale),
      plans: chatPlanPricing(facts, locale, average),
      nearest: nearestRows(facts, nearest, locale),
      related,
      faq: chatModelFaq(facts, locale, related, nearest, average),
      blog: [
        ...landingLink(chatModelLanding(facts), locale),
        ...blogLinks(chatModelBlogSlugs(facts), locale, getBlogPostCard),
      ],
    },
    history: buildModelHistoryView(locale, "text", facts.slug, availability),
    structuredData: buildChatModelStructuredData(
      facts,
      locale,
      chatModelMeta(facts, locale).description,
    ),
  };
}

export function buildMediaModelPageSeo(
  facts: MediaModelFacts,
  locale: CountryLanguage,
  availability: AgentEnvAvailability,
  getBlogPostCard: BlogCardLookup,
): ModelPageSeo {
  const { t } = scopedTranslation.scopedT(locale);
  return {
    seo: {
      bestFor: mediaBestForContent(facts, locale),
      plans: mediaPlanPricing(facts, locale),
      nearest: [],
      related: findRelatedMediaModels(facts, availability),
      faq: mediaModelFaq(facts, locale),
      blog: blogLinks(mediaModelBlogSlugs(facts), locale, getBlogPostCard),
    },
    history: buildModelHistoryView(
      locale,
      facts.type,
      facts.slug,
      availability,
    ),
    structuredData: buildMediaModelStructuredData(
      facts,
      locale,
      mediaModelMeta(facts, locale).description,
      facts.price === null ? null : mediaUnitText(facts.price, t),
    ),
  };
}

export interface ComparePageSeo {
  verdict: CompareVerdict;
  /** Other comparisons of the left / right model (canonical URLs). */
  moreLeft: CompareLink[];
  moreRight: CompareLink[];
  /** FAQ + read-more cards, rendered by ModelSeoSections. */
  seo: ModelSeoContent;
  /** Service per model + BreadcrumbList JSON-LD. */
  structuredData: JsonLdNode;
}

export function buildComparePageSeo(
  left: ModelFacts,
  right: ModelFacts,
  locale: CountryLanguage,
  availability: AgentEnvAvailability,
  getBlogPostCard: BlogCardLookup,
  averages: AnswerAverages | null = null,
): ComparePageSeo {
  const { t } = scopedTranslation.scopedT(locale);
  const readMore = compareReadMore(left, right);
  return {
    verdict: compareVerdict(left, right, locale),
    moreLeft: moreComparisons(left, right, availability),
    moreRight: moreComparisons(right, left, availability),
    seo: {
      bestFor: null,
      plans: null,
      nearest: [],
      related: [],
      faq: compareFaq(left, right, locale, averages),
      blog: [
        ...readMore.landings.flatMap((key) => landingLink(key, locale)),
        ...blogLinks(readMore.posts, locale, getBlogPostCard),
      ],
    },
    structuredData: buildCompareStructuredData(
      locale,
      t("compare.title", { a: left.name, b: right.name }),
      canonicalComparisonPath(left, right),
      [left, right].map((facts) => ({
        facts,
        description: chatModelMeta(facts, locale).description,
      })),
    ),
  };
}
