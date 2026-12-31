/**
 * Sitemap builder - every public, indexable page, once per locale, with
 * hreflang alternates. Pure: model registry, blog registry, diary, comparison
 * pages, a fixed list of marketing pages, plus the public pages the caller
 * passes in (those live in the DB), so it is safe to build per request.
 *
 * App pages (threads, account, admin, tools) are deliberately absent, and so
 * is what the active site has no page for.
 */

import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { withoutRouteHolds } from "next-vibe/agent/availability/route-availability";
import { resolveIdAlias } from "next-vibe/agent/chat/slugify";
import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { canonicalComparisonPathForSlugs } from "next-vibe/agent/models/public-catalog/compare-canonical";
import {
  CLAUDE_COMPARISON_ANCHORS,
  CLAUDE_COMPARISON_PARTNERS,
  EDITORIAL_COMPARISON_PAIRS,
} from "next-vibe/agent/models/public-catalog/editorial-comparison-pairs";
import {
  latestModelChangelogDate,
  MODEL_CHANGELOG_PATH,
} from "next-vibe/agent/models/public-catalog/model-changelog";
import { LINKED_COMPARISON_LIMIT } from "next-vibe/agent/models/public-catalog/model-compare";
import {
  canonicalComparisonPath,
  findAbliteratedBase,
  isIndexableComparison,
  listModelFacts,
  suggestComparisons,
} from "next-vibe/agent/models/public-catalog/model-facts";
import { listMediaFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import { NO_SKILL_ID } from "next-vibe/agent/skills/constants";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  SEO_DEFAULT_LOCALE,
  SEO_LOCALES,
  seoLanguageAlternates,
} from "next-vibe/core/i18n/core/seo-locales";
import { hasPage } from "next-vibe/core/site/has-page";

import { UNCENSORED_AI_FAQ_PATH } from "@/_pages/(unbottled)/story/blog/topics";
import { listCompareEntries } from "@/_pages/(unbottled)/story/compare/_shared/platforms";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "@/_pages/(unbottled)/story/self-host/subscription-path";
import { FAQ_UPDATED_DATE } from "@/_pages/(unbottled)/story/uncensored-ai-faq/faq-data";
import { listDiaryEntries } from "@/diary/entries";
import { DIARY_PATH, diaryEntryPath } from "@/diary/paths";
import { configScopedTranslation } from "@/env/i18n";
import { BLOG_POSTS, blogPostSeoLocales } from "@/seo/blog-posts";
import { AI_SERVICE_PAGES, aiServicePath } from "@/status/ai/services";

import { COMPARE_PAIR_DEMAND } from "./compare-demand";
import { MODEL_PAGE_DEMAND } from "./model-demand";

/** Date of the latest built-in skill landing page and catalog update. */
export const SKILLS_UPDATED_DATE = "2026-12-14";

/** Public marketing pages (locale-less paths). */
export const SITEMAP_STATIC_PATHS: readonly string[] = [
  "/story",
  "/story/about-us",
  "/story/uncensored-ai",
  "/story/uncensored-ai-faq",
  "/story/abliterated-ai-chat",
  "/story/blog",
  "/story/careers",
  "/story/framework",
  "/story/self-host",
  AI_SUBSCRIPTION_GUIDE_PATH,
  "/story/business",
  "/story/build-a-skill",
  "/story/earn",
  "/story/partners",
  "/story/refusal-index",
  "/story/invest",
  "/story/newsletter",
  "/story/imprint",
  "/story/privacy-policy",
  "/story/terms-of-service",
  "/story/dpa",
  "/story/security",
  "/docs/api",
  "/subscription/overview",
  "/subscription/prices",
  "/help",
  "/status",
  ...AI_SERVICE_PAGES.map(({ id }) => aiServicePath(id)),
  "/skills",
  "/models",
  "/models/compare",
  "/media-studio",
  ...CREATE_KINDS.map((kind) => `/media-studio/${kind}`),
];

export interface SitemapEntry {
  /** Locale-less path, e.g. "/models/claude-opus-5-5". */
  path: string;
  /** YYYY-MM-DD when known. */
  lastmod: string | null;
  locales?: readonly CountryLanguage[];
}

/** A public skill landing page (/skill/<id>). */
export interface SitemapSkillPage {
  /** Built-in skill id or community skill slug. */
  id: string;
  updatedAt: Date | null;
}

/** A public page that lives in the DB: a skill, or any page with its path. */
export type SitemapStoredPage = SitemapSkillPage | SitemapEntry;

/** Indexable locales - shared with page canonical/hreflang tags. */
export function sitemapLocales(): readonly CountryLanguage[] {
  return SEO_LOCALES;
}

/**
 * Models are listed only when their provider API key is configured on this
 * instance (`availability`), same rule as the model pages themselves.
 */
export function collectSitemapEntries(
  availability: AgentEnvAvailability,
  storedPages: readonly SitemapStoredPage[] = [],
  onSite: (path: string) => boolean = hasPage,
): SitemapEntry[] {
  const entries: SitemapEntry[] = SITEMAP_STATIC_PATHS.map((path) => ({
    path,
    lastmod:
      path === UNCENSORED_AI_FAQ_PATH
        ? FAQ_UPDATED_DATE
        : path === "/skills"
          ? SKILLS_UPDATED_DATE
          : null,
  }));

  for (const [slug, { date }] of Object.entries(BLOG_POSTS)) {
    entries.push({
      path: `/story/blog/${slug}`,
      lastmod: date,
      locales: blogPostSeoLocales(slug),
    });
  }

  const days = listDiaryEntries(SEO_DEFAULT_LOCALE).map(({ date }) => date);
  entries.push(
    { path: DIARY_PATH, lastmod: days[0] ?? null },
    ...days.map((date) => ({ path: diaryEntryPath(date), lastmod: date })),
  );

  entries.push(...listCompareEntries());

  entries.push({
    path: MODEL_CHANGELOG_PATH,
    lastmod: latestModelChangelogDate(),
  });

  const seenSkills = new Set<string>();
  for (const skill of storedPages) {
    if ("path" in skill) {
      entries.push(skill);
      continue;
    }
    if (
      seenSkills.has(skill.id) ||
      !/^[a-z0-9][a-z0-9-]*$/.test(skill.id) ||
      skill.id === NO_SKILL_ID ||
      resolveIdAlias(skill.id) !== skill.id
    ) {
      continue;
    }
    seenSkills.add(skill.id);
    entries.push({
      path: `/skill/${encodeURIComponent(skill.id)}`,
      lastmod:
        skill.updatedAt?.toISOString().slice(0, 10) ?? SKILLS_UPDATED_DATE,
    });
  }

  const model = modelSitemapEntries(availability);
  return [...entries, ...model.pages, ...model.comparisons].filter(({ path }) =>
    onSite(path),
  );
}

/**
 * Sitemap locales of one model page (/models/<slug>). Every edition stays
 * served, indexable and linked from the model hubs and hreflang tags; the
 * sitemap lists only the editions with a reason to crawl them:
 * - the x-default locale for current models, except individual speech
 *   voices without observed search demand (the speech studio stays listed);
 * - every SEO locale whose edition had search impressions in the
 *   MODEL_PAGE_DEMAND snapshot (legacy models too, while they are searched).
 * Listing all 12 editions of ~750 models (mostly TTS voices)
 * made 9k of 14.4k sitemap URLs, while Google left 10.4k URLs "discovered,
 * currently not indexed", canonical guides included (2026-12-18).
 */
export function modelPageSitemapLocales(
  slug: string,
  isLegacy: boolean,
  isVoice = false,
): readonly CountryLanguage[] {
  const demand = MODEL_PAGE_DEMAND[slug] ?? [];
  const includeDefault = !isLegacy && (!isVoice || demand.length > 0);
  return sitemapLocales().filter(
    (locale) =>
      demand.includes(locale) ||
      (includeDefault && locale === SEO_DEFAULT_LOCALE),
  );
}

/**
 * Sitemap locales of one model comparison page (/models/compare/<left>/<right>).
 * Same principle as modelPageSitemapLocales: every edition stays served,
 * indexable and linked from the model pages and HTML hreflang tags; the sitemap
 * lists x-default for every sitemapped pair plus every SEO locale whose edition
 * had search impressions in the COMPARE_PAIR_DEMAND snapshot. Listing all 12
 * editions of ~298 pairs added 3,576 URLs (~26% of "Discovered - currently not
 * indexed" in GSC on 2026-12-20) while 89% had zero impressions in 90 days.
 */
export function comparePairSitemapLocales(
  path: string,
): readonly CountryLanguage[] {
  const demand = comparisonDemandLocales(path);
  return sitemapLocales().filter(
    (locale) => locale === SEO_DEFAULT_LOCALE || demand.has(locale),
  );
}

/** Locales in which people search for this comparison page. */
export function comparisonDemandLocales(
  path: string,
): ReadonlySet<CountryLanguage> {
  return comparisonDemand.get(path)?.locales ?? new Set();
}

/** Search demand by comparison page: both spellings of a pair are one page. */
const comparisonDemand = new Map<
  string,
  { slugs: readonly [string, string]; locales: Set<CountryLanguage> }
>();
for (const [pair, locales] of Object.entries(COMPARE_PAIR_DEMAND)) {
  const [left = "", right = ""] = pair.split("/");
  const path = canonicalComparisonPathForSlugs(left, right);
  const known = comparisonDemand.get(path);
  comparisonDemand.set(path, {
    slugs: [left, right],
    locales: new Set([...(known?.locales ?? []), ...locales]),
  });
}

/**
 * Model pages and their comparison pages depend only on the static model
 * registry and this instance's provider availability, yet building them is
 * quadratic (every model's comparison suggestions scan every model): ~110 ms
 * of synchronous CPU per call on prod (2026-12-11 06:30 [EventLoop] Elevated
 * lag during indexnow:list-urls, hot frames listModelFacts and
 * suggestComparisons). Built once per availability, like the model facts.
 */
let modelSitemapSnapshot:
  | {
      key: string;
      pages: readonly SitemapEntry[];
      comparisons: readonly SitemapEntry[];
    }
  | undefined;

function modelSitemapEntries(requested: AgentEnvAvailability): {
  pages: readonly SitemapEntry[];
  comparisons: readonly SitemapEntry[];
} {
  const availability = withoutRouteHolds(requested);
  const key = JSON.stringify(availability);
  if (modelSitemapSnapshot?.key === key) {
    return modelSitemapSnapshot;
  }
  const entries: SitemapEntry[] = [];
  const models = listModelFacts(availability);
  const seenPairs = new Set<string>();
  const byId = new Map(models.map((model) => [model.id, model]));
  for (const facts of [...models, ...listMediaFacts(availability)]) {
    const locales = modelPageSitemapLocales(
      facts.slug,
      facts.isLegacy,
      "type" in facts && facts.type === "tts",
    );
    if (locales.length > 0) {
      entries.push({ path: `/models/${facts.slug}`, lastmod: null, locales });
    }
  }
  for (const facts of models) {
    for (const other of suggestComparisons(
      facts,
      availability,
      LINKED_COMPARISON_LIMIT,
    )) {
      const path = canonicalComparisonPath(facts, other);
      seenPairs.add(path);
    }
  }
  const claude = CLAUDE_COMPARISON_ANCHORS.find(
    (id) => byId.get(id)?.isLegacy === false,
  );
  const claudePairs =
    claude === undefined
      ? []
      : CLAUDE_COMPARISON_PARTNERS.map(
          (id): readonly [typeof claude, typeof id] => [claude, id],
        );
  for (const [a, b] of [...EDITORIAL_COMPARISON_PAIRS, ...claudePairs]) {
    const left = byId.get(a);
    const right = byId.get(b);
    if (left && right && isIndexableComparison(left, right)) {
      seenPairs.add(canonicalComparisonPath(left, right));
    }
  }
  const bySlug = new Map(models.map((model) => [model.slug, model]));
  for (const [path, { slugs }] of comparisonDemand) {
    const left = bySlug.get(slugs[0]);
    const right = bySlug.get(slugs[1]);
    if (left && right && isIndexableComparison(left, right)) {
      seenPairs.add(path);
    }
  }
  const currentModels = models.filter((model) => !model.isLegacy);
  for (const model of currentModels) {
    if (model.uncensoredMethod !== "abliterated") {
      continue;
    }
    const base = findAbliteratedBase(model, currentModels);
    if (base) {
      seenPairs.add(canonicalComparisonPath(base, model));
    }
  }
  modelSitemapSnapshot = {
    key,
    pages: entries,
    comparisons: [...seenPairs].map((path) => ({
      path,
      lastmod: null,
      locales: comparePairSitemapLocales(path),
    })),
  };
  return modelSitemapSnapshot;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Public origin, same source as every page's canonical/hreflang tags
 * (metadataGenerator). Never NEXT_PUBLIC_APP_URL: Next prerenders this route
 * at build time, before the runtime env exists, so prod shipped
 * http://localhost:3000 in every <loc>.
 */
function publicBaseUrl(): string {
  const { t } = configScopedTranslation.scopedT("en-GLOBAL");
  return t("websiteUrl");
}

/** One sitemap `<loc>` with its `<lastmod>` (YYYY-MM-DD or null) and optional deploy revision hash. */
export interface SitemapUrl {
  url: string;
  lastmod: string | null;
  revision?: string | null;
}

/**
 * Every absolute `<loc>` the sitemap lists, in the same order. IndexNow
 * submits exactly this set, so a page is pinged iff crawlers can find it.
 */
export function listSitemapUrls(
  availability: AgentEnvAvailability,
  storedPages: readonly SitemapStoredPage[] = [],
  baseUrl: string = publicBaseUrl(),
): SitemapUrl[] {
  const base = baseUrl.replace(/\/+$/, "");
  const urls: SitemapUrl[] = [];
  for (const entry of collectSitemapEntries(availability, storedPages)) {
    for (const locale of entry.locales ?? sitemapLocales()) {
      urls.push({
        url: `${base}/${locale}${entry.path}`,
        lastmod: entry.lastmod,
      });
    }
  }
  return urls;
}

/**
 * Child sitemaps by page type, one per type and locale, so Search Console
 * reports indexing per type and language instead of one 5,000-URL blob.
 */
export const SITEMAP_TYPES = [
  "story",
  "blog",
  "models",
  "compare",
  "skills",
  "docs",
] as const;
export type SitemapType = (typeof SITEMAP_TYPES)[number];

/** Page type of a locale-less sitemap path. */
export function sitemapType(path: string): SitemapType {
  if (path === "/story/blog" || path.startsWith("/story/blog/")) {
    return "blog";
  }
  if (
    path === "/models/compare" ||
    path.startsWith("/models/compare/") ||
    path.startsWith("/story/compare/")
  ) {
    return "compare";
  }
  if (
    path === "/models" ||
    path.startsWith("/models/") ||
    path === "/media-studio" ||
    path.startsWith("/media-studio/")
  ) {
    return "models";
  }
  if (path === "/skills" || path.startsWith("/skill/")) {
    return "skills";
  }
  if (path === "/help" || path === "/docs" || path.startsWith("/docs/")) {
    return "docs";
  }
  return "story";
}

/** One child sitemap: a page type in one locale. */
export interface SitemapPart {
  type: SitemapType;
  locale: CountryLanguage;
}

/** Child sitemap URL (served by /sitemap.xml itself). */
export function sitemapPartUrl(base: string, part: SitemapPart): string {
  const query = new URLSearchParams({ type: part.type, locale: part.locale });
  return `${base.replace(/\/+$/, "")}/sitemap.xml?${query.toString()}`;
}

/** Parse `?type=&locale=`; null when either is missing or unknown. */
export function parseSitemapPart(params: {
  type?: string | null;
  locale?: string | null;
}): SitemapPart | null {
  const type = SITEMAP_TYPES.find((value) => value === params.type);
  const locale = sitemapLocales().find((value) => value === params.locale);
  return type && locale ? { type, locale } : null;
}

/**
 * Sitemap index: every non-empty type x locale child, with the newest
 * lastmod of its pages when any page has one.
 */
export function buildSitemapIndexXml(
  availability: AgentEnvAvailability,
  storedPages: readonly SitemapStoredPage[] = [],
  baseUrl: string = publicBaseUrl(),
): string {
  const base = baseUrl.replace(/\/+$/, "");
  const newest = new Map<SitemapType, string | null>();
  for (const entry of collectSitemapEntries(availability, storedPages)) {
    const type = sitemapType(entry.path);
    const current = newest.get(type) ?? null;
    newest.set(
      type,
      entry.lastmod !== null && (current === null || entry.lastmod > current)
        ? entry.lastmod
        : current,
    );
  }
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
  ];
  for (const type of SITEMAP_TYPES) {
    if (!newest.has(type)) {
      continue;
    }
    const lastmod = newest.get(type) ?? null;
    for (const locale of sitemapLocales()) {
      lines.push(`  <sitemap>`);
      lines.push(
        `    <loc>${escapeXml(sitemapPartUrl(base, { type, locale }))}</loc>`,
      );
      if (lastmod !== null) {
        lines.push(`    <lastmod>${lastmod}</lastmod>`);
      }
      lines.push(`  </sitemap>`);
    }
  }
  lines.push(`</sitemapindex>`, ``);
  return lines.join("\n");
}

/**
 * A urlset with hreflang alternates: every page in every SEO locale, or only
 * one child sitemap's pages when `part` is given.
 */
export function buildSitemapXml(
  availability: AgentEnvAvailability,
  storedPages: readonly SitemapStoredPage[] = [],
  baseUrl: string = publicBaseUrl(),
  part: SitemapPart | null = null,
): string {
  const base = baseUrl.replace(/\/+$/, "");
  const locales = part === null ? sitemapLocales() : [part.locale];
  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
  ];

  for (const entry of collectSitemapEntries(availability, storedPages)) {
    if (part !== null && sitemapType(entry.path) !== part.type) {
      continue;
    }
    const editionLocales = entry.locales ?? sitemapLocales();
    const languageUrls = seoLanguageAlternates(
      base,
      entry.path,
      editionLocales,
    );
    const alternates = Object.entries(languageUrls).map(
      ([language, url]) =>
        `    <xhtml:link rel="alternate" hreflang="${language}" href="${escapeXml(url)}"/>`,
    );
    for (const locale of locales) {
      if (!editionLocales.includes(locale)) {
        continue;
      }
      lines.push(`  <url>`);
      lines.push(
        `    <loc>${escapeXml(`${base}/${locale}${entry.path}`)}</loc>`,
      );
      if (entry.lastmod !== null) {
        lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
      }
      lines.push(...alternates);
      lines.push(`  </url>`);
    }
  }

  lines.push(`</urlset>`, ``);
  return lines.join("\n");
}
