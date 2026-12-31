import { COMPARE_PAIR_DEMAND } from "next-vibe/agent/models/public-catalog/compare-demand";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { describe, expect, test } from "bun:test";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { SkillsRepository } from "next-vibe/agent/skills/repository";
import {
  seoLanguageAlternates,
  SEO_LOCALES,
} from "next-vibe/core/i18n/core/seo-locales";

import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { moreComparisons } from "next-vibe/agent/models/public-catalog/model-compare";
import {
  canonicalComparisonPath,
  isIndexableComparison,
  listModelFacts,
  suggestComparisons,
} from "next-vibe/agent/models/public-catalog/model-facts";
import { listMediaFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import { BLOG_POSTS, GUIDES_PENDING_PT_ID } from "@/seo/blog-posts";
import {
  buildSitemapIndexXml,
  buildSitemapXml,
  collectSitemapEntries,
  comparePairSitemapLocales,
  listSitemapUrls,
  modelPageSitemapLocales,
  parseSitemapPart,
  SITEMAP_STATIC_PATHS,
  SITEMAP_TYPES,
  SKILLS_UPDATED_DATE,
  sitemapType,
} from "./build-sitemap";
import { MODEL_PAGE_DEMAND } from "./model-demand";
import { NextRequest } from "next-vibe/ui/lib/request";

import * as rootRoute from "@/sitemap.xml/route";

function requestSitemap(url: string): Promise<Response> {
  return rootRoute.GET(new NextRequest(url), {
    params: Promise.resolve({ locale: defaultLocale }),
  });
}

/** Every provider key configured. */
const ALL: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: true,
  voice: true,
  braveSearch: true,
  kagiSearch: true,
  mojeekSearch: true,
  yepSearch: true,
  anySearch: true,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  scrappey: true,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  edenAiStt: true,
  deepgram: true,
  openAiTts: true,
  edenAiTts: true,
  elevenlabs: true,
  unbottledSystem: false,
  unbottledForce: false,
};

const BASE = "https://example.test";

function locs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? "");
}

function pathsUnder(urls: readonly string[], prefix: string): string[] {
  return urls.filter((url) => {
    const path = url.slice(BASE.length).replace(/^\/[a-z]{2}-[A-Z]+/, "");
    return path.startsWith(prefix);
  });
}

describe("sitemap.xml", () => {
  test("lists every model, comparison, media, skill and published blog edition", () => {
    const skillPages = [
      ...SkillsRepository.listPublicDefaultSkillIds().map((id) => ({
        id,
        updatedAt: null,
      })),
      { id: "community-skill", updatedAt: new Date("2026-11-01T10:00:00Z") },
    ];
    const urls = locs(buildSitemapXml(ALL, skillPages, BASE));
    const n = SEO_LOCALES.length;
    const blogUrls = new Set(pathsUnder(urls, "/story/blog/"));

    const chat = listModelFacts(ALL);
    const media = listMediaFacts(ALL);
    expect(chat.length).toBeGreaterThan(0);
    expect(media.length).toBeGreaterThan(0);

    const compare = pathsUnder(urls, "/models/compare/");
    const modelPages = pathsUnder(urls, "/models/").filter(
      (url) =>
        !url.includes("/models/compare/") &&
        !url.endsWith("/models/compare") &&
        !url.endsWith("/models/changelog"),
    );
    // Model pages: only the editions modelPageSitemapLocales lists.
    expect(modelPages.length).toBe(
      [...chat, ...media].reduce(
        (sum, facts) =>
          sum +
          modelPageSitemapLocales(
            facts.slug,
            facts.isLegacy,
            "type" in facts && facts.type === "tts",
          ).length,
        0,
      ),
    );
    expect(modelPages.length).toBeLessThan((chat.length + media.length) * n);
    expect(compare.length).toBeGreaterThan(0);
    expect(pathsUnder(urls, "/skill/").length).toBe(skillPages.length * n);
    const pendingGuides = new Set<string>(
      GUIDES_PENDING_PT_ID.map(([slug]) => slug),
    );
    expect(blogUrls.size).toBe(
      Object.keys(BLOG_POSTS).length * n - pendingGuides.size * 2,
    );

    for (const locale of SEO_LOCALES) {
      expect(urls).toContain(`${BASE}/${locale}/story`);
      expect(urls).toContain(`${BASE}/${locale}/story/uncensored-ai`);
      expect(urls).toContain(`${BASE}/${locale}/story/uncensored-ai-faq`);
      expect(urls).toContain(`${BASE}/${locale}/story/abliterated-ai-chat`);
      expect(urls).toContain(`${BASE}/${locale}/skill/community-skill`);
      expect(urls).toContain(`${BASE}/${locale}/models/changelog`);
      for (const slug of Object.keys(BLOG_POSTS)) {
        const pending =
          (locale === "pt-BR" || locale === "id-ID") && pendingGuides.has(slug);
        expect(blogUrls.has(`${BASE}/${locale}/story/blog/${slug}`)).toBe(
          !pending,
        );
      }
    }
    for (const facts of [...chat, ...media]) {
      const isVoice = "type" in facts && facts.type === "tts";
      const hasDemand = (MODEL_PAGE_DEMAND[facts.slug]?.length ?? 0) > 0;
      expect(urls.includes(`${BASE}/en-GLOBAL/models/${facts.slug}`)).toBe(
        (!facts.isLegacy && (!isVoice || hasDemand)) ||
          (MODEL_PAGE_DEMAND[facts.slug]?.includes("en-GLOBAL") ?? false),
      );
    }
    const faqEntry = collectSitemapEntries(ALL).find(
      (entry) => entry.path === "/story/uncensored-ai-faq",
    );
    expect(faqEntry?.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const skillsIndexEntry = collectSitemapEntries(ALL, skillPages).find(
      (entry) => entry.path === "/skills",
    );
    expect(skillsIndexEntry?.lastmod).toBe(SKILLS_UPDATED_DATE);
    const builtInSkillEntry = collectSitemapEntries(ALL, skillPages).find(
      (entry) => entry.path === "/skill/uncensored-agent",
    );
    expect(builtInSkillEntry?.lastmod).toBe(SKILLS_UPDATED_DATE);
    const communitySkillEntry = collectSitemapEntries(ALL, skillPages).find(
      (entry) => entry.path === "/skill/community-skill",
    );
    expect(communitySkillEntry?.lastmod).toBe("2026-11-01");
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.length).toBeGreaterThan(SITEMAP_STATIC_PATHS.length * n);
  });

  test("lists only published blog editions in child sitemaps and hreflang", () => {
    const en = buildSitemapXml(ALL, [], BASE, {
      type: "blog",
      locale: "en-GLOBAL",
    });
    for (const locale of ["pt-BR", "id-ID"] as const) {
      const localized = buildSitemapXml(ALL, [], BASE, {
        type: "blog",
        locale,
      });
      expect(localized).toContain(
        `<loc>${BASE}/${locale}/story/blog/chub-ai-alternatives</loc>`,
      );
      for (const [slug] of GUIDES_PENDING_PT_ID) {
        expect(en).toContain(`<loc>${BASE}/en-GLOBAL/story/blog/${slug}</loc>`);
        const deferredHref = `${BASE}/${locale}/story/blog/${slug}`;
        expect(en).not.toContain(deferredHref);
        expect(localized).not.toContain(deferredHref);
      }
    }
  });

  test("lists the public hub pages (help, self-host, framework, business, create, skills, pricing) in every SEO locale", () => {
    const urls = new Set(locs(buildSitemapXml(ALL, [], BASE)));
    const hubs = [
      "/help",
      "/docs/api",
      "/story/self-host",
      "/story/self-host/use-your-ai-subscription",
      "/story/framework",
      "/story/business",
      "/story/build-a-skill",
      "/subscription/overview",
      "/subscription/prices",
      "/skills",
      "/models",
      "/models/changelog",
      "/media-studio",
      ...CREATE_KINDS.map((kind) => `/media-studio/${kind}`),
    ];
    for (const locale of SEO_LOCALES) {
      for (const path of hubs) {
        expect(urls.has(`${BASE}/${locale}${path}`), `${locale}${path}`).toBe(
          true,
        );
      }
    }
  });

  test("GET serves model pages whenever a chat provider key is configured", async () => {
    const availability = await getEnvAvailability();
    const index = await requestSitemap("http://localhost/sitemap.xml");
    expect(index.status).toBe(200);
    const children = locs(await index.text());
    expect(children.length).toBeGreaterThan(0);
    const fetchChild = async (type: string): Promise<string[]> => {
      const child = children.find((url) =>
        url.endsWith(`?type=${type}&amp;locale=en-GLOBAL`),
      );
      if (!child) {
        return [];
      }
      const query = child.slice(child.indexOf("?")).replaceAll("&amp;", "&");
      const response = await requestSitemap(
        `http://localhost/sitemap.xml${query}`,
      );
      expect(response.status).toBe(200);
      return locs(await response.text());
    };
    expect((await fetchChild("skills")).length).toBeGreaterThan(0);
    if (listModelFacts(availability).length > 0) {
      expect((await fetchChild("models")).length).toBeGreaterThan(0);
    }
    const unknown = await requestSitemap(
      "http://localhost/sitemap.xml?type=nope&locale=en-GLOBAL",
    );
    expect(unknown.status).toBe(404);
    const nonCanonical = await requestSitemap(
      "http://localhost/sitemap.xml?type=blog&locale=en-US",
    );
    expect(nonCanonical.status).toBe(404);
  }, 60_000);

  test("lists a model page in x-default plus the locales with search demand", () => {
    expect(modelPageSitemapLocales("no-such-model-slug", false)).toEqual([
      "en-GLOBAL",
    ]);
    expect(modelPageSitemapLocales("no-such-model-slug", true)).toEqual([]);
    const [slug, demand] = Object.entries(MODEL_PAGE_DEMAND).find(
      ([, locales]) => locales.length > 1 && !locales.includes("en-GLOBAL"),
    ) ?? ["", []];
    expect(slug).not.toBe("");
    expect(modelPageSitemapLocales(slug, true)).toEqual(
      SEO_LOCALES.filter((locale) => demand.includes(locale)),
    );
    expect(modelPageSitemapLocales(slug, false)).toEqual(
      SEO_LOCALES.filter(
        (locale) => demand.includes(locale) || locale === "en-GLOBAL",
      ),
    );
    expect(modelPageSitemapLocales("no-such-voice", false, true)).toEqual([]);
    expect(modelPageSitemapLocales(slug, false, true)).toContain("en-GLOBAL");
    // Snapshot holds SEO locales only (en-US folded into en-GLOBAL).
    for (const locales of Object.values(MODEL_PAGE_DEMAND)) {
      for (const locale of locales) {
        expect(SEO_LOCALES).toContain(locale);
      }
    }
  });

  test("lists a model comparison pair in x-default plus locales with search demand", () => {
    expect(comparePairSitemapLocales("/models/compare/no-a/no-b")).toEqual([
      "en-GLOBAL",
    ]);
    const facts = new Map(
      listModelFacts(ALL).map((model) => [model.slug, model]),
    );
    const listed = new Map(
      collectSitemapEntries(ALL).map((entry) => [entry.path, entry.locales]),
    );
    let checked = 0;
    for (const [pair, demand] of Object.entries(COMPARE_PAIR_DEMAND)) {
      for (const locale of demand) {
        expect(SEO_LOCALES).toContain(locale);
      }
      const [left, right] = pair.split("/").map((slug) => facts.get(slug));
      if (!left || !right) {
        continue;
      }
      // Search Console knows some pairs in both orders: they are one page.
      const path = canonicalComparisonPath(left, right);
      if (isIndexableComparison(left, right)) {
        checked += 1;
        expect(listed.get(path), pair).toEqual(
          expect.arrayContaining(["en-GLOBAL", ...demand]),
        );
      } else {
        expect(listed.has(path), pair).toBe(false);
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  test("index splits every URL into exactly one type x locale child", () => {
    const skillPages = [{ id: "community-skill", updatedAt: null }];
    const full = locs(buildSitemapXml(ALL, skillPages, BASE));
    const index = buildSitemapIndexXml(ALL, skillPages, BASE);
    expect(index).toContain("<sitemapindex");
    const children = locs(index);
    expect(children.length).toBe(SITEMAP_TYPES.length * SEO_LOCALES.length);
    const union: string[] = [];
    for (const child of children) {
      const params = new URL(child.replaceAll("&amp;", "&")).searchParams;
      const part = parseSitemapPart({
        type: params.get("type"),
        locale: params.get("locale"),
      });
      if (!part) {
        expect.unreachable(`unparseable child ${child}`);
      }
      const urls = locs(buildSitemapXml(ALL, skillPages, BASE, part));
      expect(urls.length, child).toBeGreaterThan(0);
      for (const url of urls) {
        expect(url.startsWith(`${BASE}/${part.locale}/`), url).toBe(true);
        const path = new URL(url).pathname.slice(part.locale.length + 1);
        expect(sitemapType(path), url).toBe(part.type);
      }
      union.push(...urls);
    }
    expect(union.toSorted()).toEqual(full.toSorted());
    expect(
      listSitemapUrls(ALL, skillPages, BASE).map(({ url }) => url),
    ).toEqual(full);
    // en-US canonicalizes to en-GLOBAL: never listed.
    expect(full.some((url) => url.startsWith(`${BASE}/en-US/`))).toBe(false);
  });

  test("omits redirecting paths and skill IDs that do not resolve as landing pages", () => {
    const xml = buildSitemapXml(
      ALL,
      [
        "community-skill",
        "community-skill",
        "science-bot",
        "thea__brilliant",
        "default",
        ".",
        "oops/",
      ].map((id) => ({ id, updatedAt: null })),
      BASE,
    );
    const urls = locs(xml);
    expect(pathsUnder(urls, "/skill/")).toEqual(
      SEO_LOCALES.map((locale) => `${BASE}/${locale}/skill/community-skill`),
    );
    for (const locale of SEO_LOCALES) {
      expect(urls).not.toContain(`${BASE}/${locale}`);
      expect(urls).not.toContain(`${BASE}/${locale}/subscription`);
      expect(urls).not.toContain(`${BASE}/${locale}/pricing`);
    }
    expect(urls.some((url) => url.endsWith("/"))).toBe(false);
  });

  test("builds the model and comparison entries once per availability", () => {
    const first = collectSitemapEntries(ALL);
    const second = collectSitemapEntries(ALL, [
      { id: "some-community-skill", updatedAt: null },
    ]);
    const modelPath = `/models/${listModelFacts(ALL)[0]?.slug ?? ""}`;
    const firstModel = first.find(({ path }) => path === modelPath);
    const secondModel = second.find(({ path }) => path === modelPath);
    expect(firstModel).toBeDefined();
    // Same object: the quadratic comparison scan did not run again.
    expect(secondModel).toBe(firstModel);
    expect(
      second.some(({ path }) => path === "/skill/some-community-skill"),
    ).toBe(true);
    const none = Object.fromEntries(
      Object.keys(ALL).map((key) => [key, false]),
    );
    const without = collectSitemapEntries({ ...ALL, ...none });
    expect(
      without.find(({ path }) => path === firstModel?.path),
    ).toBeUndefined();
  });

  test("includes the comparison targets linked from model detail and comparison pages", () => {
    const paths = new Set(collectSitemapEntries(ALL).map(({ path }) => path));
    const models = listModelFacts(ALL);
    const byId = new Map(models.map((facts) => [facts.id, facts]));
    for (const facts of models) {
      const suggestions = suggestComparisons(facts, ALL);
      for (const other of suggestions) {
        expect(paths.has(canonicalComparisonPath(facts, other))).toBe(true);
      }
      const first = suggestions[0];
      const exclude = first && byId.get(first.id);
      if (exclude) {
        for (const link of moreComparisons(facts, exclude, ALL)) {
          expect(paths.has(link.path)).toBe(true);
        }
      }
    }
  });

  test("lists one URL per comparison and points every hreflang at a listed canonical", () => {
    const xml = buildSitemapXml(ALL, [], BASE);
    const urls = new Set(locs(xml));
    const chatModels = new Map(
      listModelFacts(ALL).map((facts) => [facts.slug, facts]),
    );
    for (const url of pathsUnder([...urls], "/models/compare/")) {
      const [, locale, , , leftSlug, rightSlug] = new URL(url).pathname.split(
        "/",
      );
      const left = leftSlug && chatModels.get(leftSlug);
      const right = rightSlug && chatModels.get(rightSlug);
      if (!left || !right) {
        expect.unreachable("sitemap compares unavailable models");
      }
      expect(left.id).not.toBe(right.id);
      expect(isIndexableComparison(left, right)).toBe(true);
      const path = canonicalComparisonPath(left, right);
      expect(path).toBe(canonicalComparisonPath(right, left));
      expect(url).toBe(`${BASE}/${locale}${path}`);
    }
    for (const locale of comparePairSitemapLocales(
      "/models/compare/deepseek-r1/deepseek-v4-pro",
    )) {
      expect(
        urls.has(
          `${BASE}/${locale}/models/compare/deepseek-r1/deepseek-v4-pro`,
        ),
      ).toBe(true);
    }
    // Every legacy model with an available successor has its upgrade comparison
    // in the sitemap (real "old vs new" search queries).
    const legacyWithSuccessor = listModelFacts(ALL).filter(
      (facts) => facts.isLegacy && facts.successor !== null,
    );
    expect(legacyWithSuccessor.length).toBeGreaterThan(0);
    for (const legacy of legacyWithSuccessor) {
      if (!legacy.successor) {
        continue;
      }
      const upgradePath = canonicalComparisonPath(legacy, legacy.successor);
      for (const locale of comparePairSitemapLocales(upgradePath)) {
        expect(urls.has(`${BASE}/${locale}${upgradePath}`)).toBe(true);
      }
    }
    const modelFactsBySlug = new Map(
      [...listModelFacts(ALL), ...listMediaFacts(ALL)].map((facts) => [
        facts.slug,
        facts,
      ]),
    );
    for (const block of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const page = block[1] ?? "";
      const [url] = locs(page);
      if (!url) {
        expect.unreachable("sitemap entry lacks loc");
      }
      const [, , ...path] = new URL(url).pathname.split("/");
      const alternates = Object.fromEntries(
        [...page.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(
          ([, language, href]) => [language, href],
        ),
      );
      const localeFreePath = `/${path.join("/")}`;
      const pendingTranslation = GUIDES_PENDING_PT_ID.some(
        ([slug]) => localeFreePath === `/story/blog/${slug}`,
      );
      const modelPage = modelFactsBySlug.get(
        localeFreePath.slice("/models/".length),
      );
      const editionLocales = modelPage
        ? modelPageSitemapLocales(
            modelPage.slug,
            modelPage.isLegacy,
            "type" in modelPage && modelPage.type === "tts",
          )
        : localeFreePath.startsWith("/models/compare/")
          ? comparePairSitemapLocales(localeFreePath)
          : pendingTranslation
            ? SEO_LOCALES.filter(
                (locale) => locale !== "pt-BR" && locale !== "id-ID",
              )
            : SEO_LOCALES;
      expect(alternates).toEqual(
        seoLanguageAlternates(BASE, localeFreePath, editionLocales),
      );
      for (const target of Object.values(alternates)) {
        expect(urls.has(target ?? "")).toBe(true);
      }
    }
  });

  test("lists only self-canonical URL shapes: SEO locale, no query, no skill variant, no trailing slash", () => {
    const xml = buildSitemapXml(ALL, [], BASE);
    const seo = new Set<string>(SEO_LOCALES);
    for (const url of locs(xml)) {
      const parsed = new URL(url);
      const [, locale, ...rest] = parsed.pathname.split("/");
      // Non-SEO locales (en-US, pl-US, ...) canonicalize to an SEO locale.
      expect(seo.has(locale ?? "")).toBe(true);
      // Query variants (?tab=, ?model=) canonicalize to the bare path.
      expect(parsed.search).toBe("");
      expect(parsed.hash).toBe("");
      expect(url.endsWith("/")).toBe(false);
      // /skill/<id>__<variant> canonicalizes to /skill/<id>.
      if (rest[0] === "skill") {
        expect(rest[1]?.includes("__")).toBe(false);
      }
    }
  });
});
